// AGRINEXT Supabase Edge Function: analyze-crop
// Phase 3: Server-side OpenRouter AI Integration (OpenAI-compatible API)
//
// Required Supabase Edge Function secrets (set via `supabase secrets set`):
//   OPENROUTER_API_KEY   - Your OpenRouter API key (NEVER expose to frontend / VITE_*)
//   OPENROUTER_MODEL     - OpenRouter model identifier configured by you
//
// Optional secrets:
//   ALLOWED_ORIGIN       - Restrict CORS origin in production (defaults to "*")
//   OPENROUTER_SITE_URL  - Optional HTTP-Referer attribution header for OpenRouter
//   OPENROUTER_APP_NAME  - Optional X-Title attribution header for OpenRouter
//
// Provided automatically by Supabase Edge Functions runtime:
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
//
// IMPORTANT:
// - External agricultural research retrieval is NOT implemented in Phase 3.
// - Never fabricate sources, citations, URLs, or publication dates.
// - Never claim a definite disease diagnosis or recommend unverified pesticides/dosages.
// - Scrapingdog is NOT used.

import { createClient } from 'npm:@supabase/supabase-js@2';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const REQUEST_TIMEOUT_MS = 25_000;
const FALLBACK_MODELS = ['google/gemma-4-26b-a4b-it:free', 'nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'] as const;
const ALLOWED_CROP_IDS = new Set([
  'tomato',
  'wheat',
  'rice',
  'cotton',
  'mustard',
  'other',
  'unknown',
]);
const ALLOWED_STAGES = new Set([
  'seedling',
  'vegetative',
  'flowering',
  'fruiting',
  'maturity',
  'unknown',
]);
const ALLOWED_INPUT_METHODS = new Set(['tap', 'text', 'voice']);

interface LocalizedText {
  hi: string;
  en: string;
}

interface PossibleExplanation {
  label: LocalizedText;
  detail: LocalizedText;
  evidenceType: 'ai_interpretation' | 'unverified';
  certainty: 'low' | 'moderate';
}

interface ValidatedAIReport {
  title: LocalizedText;
  shortSummary: LocalizedText;
  keyFinding: LocalizedText;
  keyFindingBullets: LocalizedText[];
  possibleExplanations: PossibleExplanation[];
  uncertainties: LocalizedText[];
  safeNextSteps: LocalizedText[];
  precautions: LocalizedText[];
  expertGuidance: LocalizedText;
}

interface AnalyzeRequestBody {
  action?: 'status' | 'analyze';
  queryId?: string;
  farmProfileId?: string;
  cropId?: string;
  cropNameCustom?: string;
  cropStage?: string;
  symptoms?: string[];
  customProblem?: string;
  stateName?: string;
  districtName?: string;
  villageName?: string;
  inputMethod?: string;
  photoStoragePath?: string;
}

const TRUSTED_SYSTEM_PROMPT = `
You are AGRINEXT, an agricultural information assistant for Indian farmers.
You MUST obey every safety and honesty rule below:
1. External web/document research retrieval is NOT connected in this request. You have ZERO verified external citations.
2. NEVER invent URLs, publication dates, research paper titles, bulletin numbers, ICAR/KVK quotes, or citations. Do NOT include any http:// or https:// links anywhere in your output.
3. NEVER claim a definite crop disease diagnosis from symptoms or a photograph alone.
4. NEVER recommend a chemical pesticide, fungicide, herbicide, brand name, or dosage.
5. Keep all advice calm, practical, safe, and easy for Indian farmers to understand in BOTH simple Hindi (hi) and simple English (en).
6. Explicitly communicate uncertainty and recommend inspecting fields carefully and consulting the nearest Krishi Vigyan Kendra (KVK) or calling the toll-free Kisan Call Centre (1800-180-1551) if symptoms spread or worsen.
7. Every explanation in "possibleExplanations" MUST set "evidenceType" to either "ai_interpretation" or "unverified" (never "source_supported") and "certainty" to "low" or "moderate".
8. Respond ONLY with a single valid JSON object matching this exact schema (no markdown commentary):
{
  "title": { "hi": string, "en": string },
  "shortSummary": { "hi": string, "en": string },
  "keyFinding": { "hi": string, "en": string },
  "keyFindingBullets": [{ "hi": string, "en": string }],
  "possibleExplanations": [
    {
      "label": { "hi": string, "en": string },
      "detail": { "hi": string, "en": string },
      "evidenceType": "ai_interpretation" | "unverified",
      "certainty": "low" | "moderate"
    }
  ],
  "uncertainties": [{ "hi": string, "en": string }],
  "safeNextSteps": [{ "hi": string, "en": string }],
  "precautions": [{ "hi": string, "en": string }],
  "expertGuidance": { "hi": string, "en": string }
}
`.trim();

function buildCorsHeaders(): Record<string, string> {
  const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN')?.trim() || '*';
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

function jsonResponse(body: unknown, status: number, corsHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function stripUrls(text: string): string {
  return text.replace(/https?:\/\/\S+/gi, '[link removed — no live source verified]').trim();
}

function validateLocalizedText(value: unknown, maxLen = 1200): LocalizedText | null {
  if (!value || typeof value !== 'object') return null;
  const obj = value as Record<string, unknown>;
  const hi = stripUrls(cleanText(obj.hi, maxLen));
  const en = stripUrls(cleanText(obj.en, maxLen));
  if (!hi || !en) return null;
  return { hi, en };
}

function validateLocalizedList(value: unknown, maxItems: number, maxLen = 500): LocalizedText[] {
  if (!Array.isArray(value)) return [];
  const items: LocalizedText[] = [];
  for (const entry of value) {
    if (items.length >= maxItems) break;
    const valid = validateLocalizedText(entry, maxLen);
    if (valid) items.push(valid);
  }
  return items;
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/^(?:\x60){3}(?:json)?\s*([\s\S]*?)\s*(?:\x60){3}$/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}

function validateAIReport(raw: unknown): ValidatedAIReport | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const title = validateLocalizedText(obj.title, 200);
  const shortSummary = validateLocalizedText(obj.shortSummary, 400);
  const keyFinding = validateLocalizedText(obj.keyFinding, 1500);
  const expertGuidance = validateLocalizedText(obj.expertGuidance, 700);

  if (!title || !shortSummary || !keyFinding || !expertGuidance) {
    return null;
  }

  const keyFindingBullets = validateLocalizedList(obj.keyFindingBullets, 5, 400);
  const uncertainties = validateLocalizedList(obj.uncertainties, 6, 400);
  const safeNextSteps = validateLocalizedList(obj.safeNextSteps, 6, 400);
  const precautions = validateLocalizedList(obj.precautions, 6, 400);

  const rawExplanations = Array.isArray(obj.possibleExplanations) ? obj.possibleExplanations : [];
  const possibleExplanations: PossibleExplanation[] = [];
  for (const entry of rawExplanations) {
    if (possibleExplanations.length >= 5) break;
    if (!entry || typeof entry !== 'object') continue;
    const exp = entry as Record<string, unknown>;
    const label = validateLocalizedText(exp.label, 200);
    const detail = validateLocalizedText(exp.detail, 600);
    if (!label || !detail) continue;
    const evidenceType: 'ai_interpretation' | 'unverified' =
      exp.evidenceType === 'ai_interpretation' ? 'ai_interpretation' : 'unverified';
    const certainty: 'low' | 'moderate' = exp.certainty === 'moderate' ? 'moderate' : 'low';
    possibleExplanations.push({ label, detail, evidenceType, certainty });
  }

  if (possibleExplanations.length === 0 || safeNextSteps.length === 0) {
    return null;
  }

  if (uncertainties.length === 0) {
    uncertainties.push({
      hi: 'केवल लक्षण या फोटो के आधार पर सटीक कारण की निश्चित पुष्टि नहीं की जा सकती।',
      en: 'A definite cause cannot be confirmed from symptoms or a photo alone.',
    });
  }

  if (precautions.length === 0) {
    precautions.push({
      hi: 'सटीक पहचान और विशेषज्ञ सलाह के बिना किसी भी कीटनाशक, फफूंदनाशक या दवा की खुराक का छिड़काव न करें।',
      en: 'Do not spray pesticides, fungicides, or unverified chemical dosages without confirmed guidance from a specialist.',
    });
  }

  return {
    title,
    shortSummary,
    keyFinding,
    keyFindingBullets,
    possibleExplanations,
    uncertainties,
    safeNextSteps,
    precautions,
    expertGuidance,
  };
}

function buildOfflineReport(): ValidatedAIReport {
  return {
    title: { hi: 'फसल की प्रारंभिक जाँच', en: 'Preliminary crop check' },
    shortSummary: {
      hi: 'AI सेवा अभी उपलब्ध नहीं है। यह सामान्य, सावधानीपूर्ण मार्गदर्शन है।',
      en: 'AI service is unavailable. This is general, cautious guidance.',
    },
    keyFinding: {
      hi: 'दिए गए लक्षणों से कारण की पुष्टि नहीं हो सकती। प्रभावित और स्वस्थ पौधों की तुलना करें और स्थिति पर नज़र रखें।',
      en: 'The cause cannot be confirmed from the reported symptoms. Compare affected and healthy plants and monitor changes.',
    },
    keyFindingBullets: [],
    possibleExplanations: [{
      label: { hi: 'कारण की पुष्टि बाकी है', en: 'Cause is not confirmed' },
      detail: {
        hi: 'अलग-अलग कारणों से मिलते-जुलते लक्षण हो सकते हैं; खेत का निरीक्षण ज़रूरी है।',
        en: 'Different causes can produce similar symptoms; an in-field inspection is needed.',
      },
      evidenceType: 'unverified',
      certainty: 'low',
    }],
    uncertainties: [{
      hi: 'यह ऑफ़लाइन सामान्य जानकारी है, निदान नहीं।',
      en: 'This is general offline information, not a diagnosis.',
    }],
    safeNextSteps: [
      {
        hi: 'लक्षणों में बदलाव और प्रभावित पौधों की संख्या दर्ज करें।',
        en: 'Record symptom changes and the number of affected plants.',
      },
      {
        hi: 'स्थिति बिगड़े तो निकटतम KVK या कृषि विशेषज्ञ से सलाह लें। किसान कॉल सेंटर: 1800-180-1551।',
        en: 'If the issue worsens, consult a nearby KVK or agricultural expert. Kisan Call Centre: 1800-180-1551.',
      },
    ],
    precautions: [{
      hi: 'पुष्ट पहचान और विशेषज्ञ सलाह के बिना रसायनों का छिड़काव न करें।',
      en: 'Do not spray chemicals without confirmed identification and expert advice.',
    }],
    expertGuidance: {
      hi: 'अगला कदम तय करने से पहले स्थानीय KVK या कृषि विशेषज्ञ से पुष्टि करें।',
      en: 'Confirm with your local KVK or agricultural expert before deciding on further action.',
    },
  };
}

function buildUserPrompt(payload: {
  cropId: string;
  cropNameCustom: string;
  cropStage: string;
  symptoms: string[];
  customProblem: string;
  stateName: string;
  districtName: string;
  villageName: string;
  hasPhoto: boolean;
}): string {
  const cropDisplay = payload.cropId === 'other' && payload.cropNameCustom
    ? payload.cropNameCustom
    : payload.cropId;
  const locationDisplay = [payload.villageName, payload.districtName, payload.stateName]
    .filter(Boolean)
    .join(', ') || 'Not specified';

  return JSON.stringify(
    {
      task: 'Prepare a safe, cautious, bilingual (Hindi + English) preliminary agricultural scouting report for an Indian farmer.',
      farmerReport: {
        crop: cropDisplay,
        cropStage: payload.cropStage,
        location: locationDisplay,
        selectedSymptoms: payload.symptoms,
        description: payload.customProblem || 'None provided',
        photoAttached: payload.hasPhoto,
        photoAnalysisAvailable: false,
      },
      retrievedSourcesCount: 0,
      constraintsReminder: [
        'Do NOT claim a definite disease diagnosis.',
        'Do NOT suggest chemical pesticides or dosages.',
        'Do NOT include any URLs, dates, or invented citations.',
        'State clearly that this is AI-generated preliminary guidance without live external source retrieval.',
        'Reference the local KVK (based on location if provided) and Kisan Call Centre 1800-180-1551.',
      ],
    },
    null,
    2,
  );
}

async function markQueryFailed(
  adminClient: ReturnType<typeof createClient>,
  userId: string,
  queryId: string | undefined,
  safeErrorMessage: string,
): Promise<void> {
  if (!queryId) return;
  await adminClient
    .from('crop_queries')
    .update({ status: 'failed', error_message: safeErrorMessage.slice(0, 300) })
    .eq('id', queryId)
    .eq('user_id', userId);
}

Deno.serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders();

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, corsHeaders);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
    return jsonResponse(
      { status: 'unconfigured', error: 'Supabase runtime environment variables are missing.' },
      503,
      corsHeaders,
    );
  }

  // Verify caller JWT strictly before touching AI or database.
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse(
      { error: 'Authentication required. Please sign in to use live AI analysis.' },
      401,
      corsHeaders,
    );
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser();

  if (authError || !user) {
    return jsonResponse(
      { error: 'Invalid or expired session. Please sign in again.' },
      401,
      corsHeaders,
    );
  }

  let body: AnalyzeRequestBody;
  try {
    body = (await req.json()) as AnalyzeRequestBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
  }

  const openRouterApiKey = Deno.env.get('OPENROUTER_API_KEY')?.trim() ?? '';
  const openRouterModel = Deno.env.get('OPENROUTER_MODEL')?.trim() ?? '';
  const isAiConfigured = Boolean(openRouterApiKey && openRouterModel);

  // Lightweight configuration probe (spends zero AI tokens, leaks no secrets).
  if (body.action === 'status') {
    return jsonResponse(
      {
        status: isAiConfigured ? 'ready' : 'unconfigured',
        provider: 'openrouter',
        researchEnabled: false,
      },
      200,
      corsHeaders,
    );
  }

  if (!isAiConfigured) {
    return jsonResponse(
      {
        status: 'unconfigured',
        error:
          'OPENROUTER_API_KEY and/or OPENROUTER_MODEL secrets are not configured in Supabase Edge Function secrets.',
      },
      503,
      corsHeaders,
    );
  }

  const cropId = cleanText(body.cropId, 40).toLowerCase();
  if (!ALLOWED_CROP_IDS.has(cropId)) {
    return jsonResponse({ error: 'Invalid or missing cropId.' }, 400, corsHeaders);
  }

  const cropStageRaw = cleanText(body.cropStage, 40).toLowerCase();
  const cropStage = ALLOWED_STAGES.has(cropStageRaw) ? cropStageRaw : 'unknown';
  const inputMethodRaw = cleanText(body.inputMethod, 20).toLowerCase();
  const inputMethod = ALLOWED_INPUT_METHODS.has(inputMethodRaw) ? inputMethodRaw : 'tap';

  const symptoms = Array.isArray(body.symptoms)
    ? body.symptoms.map((s) => cleanText(s, 80)).filter(Boolean).slice(0, 15)
    : [];
  const customProblem = cleanText(body.customProblem, 2000);
  const cropNameCustom = cleanText(body.cropNameCustom, 100);
  const stateName = cleanText(body.stateName, 100);
  const districtName = cleanText(body.districtName, 100);
  const villageName = cleanText(body.villageName, 120);
  const photoStoragePath = cleanText(body.photoStoragePath, 300) || null;
  const queryId = cleanText(body.queryId, 64) || undefined;
  const farmProfileId = cleanText(body.farmProfileId, 64) || null;

  if (symptoms.length === 0 && !customProblem) {
    return jsonResponse(
      { error: 'Please provide at least one symptom or a short problem description.' },
      400,
      corsHeaders,
    );
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // If updating an existing pending query, verify strict ownership first.
  if (queryId) {
    const { data: existing, error: fetchErr } = await adminClient
      .from('crop_queries')
      .select('id, user_id')
      .eq('id', queryId)
      .maybeSingle<{ id: string; user_id: string }>();

    if (fetchErr || !existing || existing.user_id !== user.id) {
      return jsonResponse({ error: 'Query not found or access denied.' }, 404, corsHeaders);
    }
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openRouterApiKey}`,
    };
    const siteUrl = Deno.env.get('OPENROUTER_SITE_URL')?.trim();
    const appName = Deno.env.get('OPENROUTER_APP_NAME')?.trim() || 'AGRINEXT';
    if (siteUrl) headers['HTTP-Referer'] = siteUrl;
    if (appName) headers['X-Title'] = appName;

    const userPrompt = buildUserPrompt({
      cropId,
      cropNameCustom,
      cropStage,
      symptoms,
      customProblem,
      stateName,
      districtName,
      villageName,
      hasPhoto: Boolean(photoStoragePath),
    });
    const models = [openRouterModel, ...FALLBACK_MODELS.filter((model) => model !== openRouterModel)];
    let content: string | null = null;
    let isOffline = false;

    for (const model of models) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      let aiResponse: Response;
      try {
        aiResponse = await fetch(OPENROUTER_API_URL, {
          method: 'POST',
          headers,
          signal: controller.signal,
          body: JSON.stringify({
            model,
            temperature: 0.2,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: TRUSTED_SYSTEM_PROMPT },
              { role: 'user', content: userPrompt },
            ],
          }),
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') continue;
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }

      if (aiResponse.status === 429) continue;
      if (!aiResponse.ok) {
        let safeMessage = 'AI provider returned an error. Please try again later.';
        if (aiResponse.status === 401 || aiResponse.status === 403) {
          safeMessage = 'OpenRouter authentication failed. Verify OPENROUTER_API_KEY secret.';
        } else if (aiResponse.status === 404) {
          safeMessage = `OpenRouter model ${model} was not found.`;
        }
        await markQueryFailed(adminClient, user.id, queryId, safeMessage);
        return jsonResponse({ error: safeMessage }, 502, corsHeaders);
      }

      const aiJson = (await aiResponse.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const responseContent = aiJson?.choices?.[0]?.message?.content;
      if (typeof responseContent === 'string' && responseContent.trim()) {
        content = responseContent;
        break;
      }

      const msg = 'OpenRouter returned an empty response.';
      await markQueryFailed(adminClient, user.id, queryId, msg);
      return jsonResponse({ error: msg }, 502, corsHeaders);
    }

    if (!content) isOffline = true;
    let validated: ValidatedAIReport;
    if (isOffline) {
      validated = buildOfflineReport();
    } else {
      let parsed: unknown;
      try {
        parsed = extractJsonObject(content);
      } catch {
        const msg = 'AI response was not valid JSON.';
        await markQueryFailed(adminClient, user.id, queryId, msg);
        return jsonResponse({ error: msg }, 502, corsHeaders);
      }

      const aiReport = validateAIReport(parsed);
      if (!aiReport) {
        const msg = 'AI response failed structure validation.';
        await markQueryFailed(adminClient, user.id, queryId, msg);
        return jsonResponse({ error: msg }, 502, corsHeaders);
      }
      validated = aiReport;
    }

    // Honest grounding statements: Phase 3 has AI synthesis ONLY, no external research yet.
    const supportedFacts: LocalizedText[] = [
      {
        hi: isOffline
          ? 'AI सेवा उपलब्ध नहीं थी; यह सामान्य सावधानीपूर्ण जानकारी है। बाहरी कृषि शोध स्रोत भी जुड़े नहीं हैं।'
          : 'इस चरण में केवल AI आधारित प्रारंभिक जानकारी तैयार की गई है; बाहरी कृषि शोध स्रोत अभी जुड़े नहीं हैं।',
        en: isOffline
          ? 'The AI service was unavailable; this is general cautious guidance, with no external agricultural research retrieval.'
          : 'This phase generates preliminary AI guidance only; external agricultural research retrieval is not connected yet.',
      },
      {
        hi: 'कोई भी मनगढ़ंत URL, प्रकाशन तिथि या सत्यापित वैज्ञानिक उद्धरण नहीं जोड़ा गया है।',
        en: 'No fabricated URLs, publication dates, or verified citations have been added.',
      },
    ];

    const sourceAgreementNote: LocalizedText = isOffline
      ? {
          hi: 'पारदर्शिता सूचना: AI सेवा उपलब्ध न होने के कारण यह सामान्य ऑफ़लाइन मार्गदर्शन है, AI निदान नहीं। लाइव कृषि स्रोत भी नहीं खोजे गए हैं। किसी भी बड़े कदम से पहले स्थानीय KVK से पुष्टि करें।',
          en: 'Transparency notice: The AI service was unavailable, so this is general offline guidance, not an AI diagnosis. No live agricultural sources were searched. Confirm locally before taking major action.',
        }
      : {
          hi: 'पारदर्शिता सूचना: यह रिपोर्ट OpenRouter AI द्वारा बनाई गई है। अभी ICAR/KVK/विश्वविद्यालय वेबसाइटों की लाइव ऑनलाइन खोज नहीं जुड़ी है, इसलिए किसी भी दवा या बड़े कदम से पहले स्थानीय KVK से पुष्टि करें।',
          en: 'Transparency notice: This report was generated by OpenRouter AI without live external retrieval from ICAR, Agricultural Universities, or KVK publications. Confirm locally before taking major action.',
        };

    const dbPayload = {
      crop_id: cropId,
      custom_crop_name: cropId === 'other' ? cropNameCustom || null : null,
      crop_stage: cropStage,
      state_name: stateName,
      district_name: districtName,
      village_name: villageName,
      symptoms,
      problem_description: customProblem,
      input_method: inputMethod,
      photo_storage_path: photoStoragePath,
      status: 'completed',
      mode: isOffline ? 'demo' : 'live',
      error_message: null,
      report_title: validated.title,
      short_summary: validated.shortSummary,
      key_finding: validated.keyFinding,
      key_finding_bullets: validated.keyFindingBullets,
      supported_facts: supportedFacts,
      possible_explanations: validated.possibleExplanations,
      uncertainties: validated.uncertainties,
      source_agreement_note: sourceAgreementNote,
      safe_next_steps: validated.safeNextSteps,
      precautions: validated.precautions,
      expert_guidance: validated.expertGuidance,
    };

    let savedRow: { id: string; created_at: string; updated_at: string };

    if (queryId) {
      const { data, error } = await adminClient
        .from('crop_queries')
        .update(dbPayload)
        .eq('id', queryId)
        .eq('user_id', user.id)
        .select('id, created_at, updated_at')
        .single<{ id: string; created_at: string; updated_at: string }>();

      if (error) {
        return jsonResponse({ error: `Failed to update report: ${error.message}` }, 500, corsHeaders);
      }
      savedRow = data;
    } else {
      const { data, error } = await adminClient
        .from('crop_queries')
        .insert({ ...dbPayload, user_id: user.id, farm_profile_id: farmProfileId })
        .select('id, created_at, updated_at')
        .single<{ id: string; created_at: string; updated_at: string }>();

      if (error) {
        return jsonResponse({ error: `Failed to save report: ${error.message}` }, 500, corsHeaders);
      }
      savedRow = data;
    }

    // Record an explicit honest placeholder source row (NO fabricated URL/date).
    const todayIso = new Date().toISOString().slice(0, 10);
    await adminClient.from('report_sources').delete().eq('query_id', savedRow.id).eq('is_demo_reference', true);

    const { data: insertedSources } = await adminClient
      .from('report_sources')
      .insert([
        {
          query_id: savedRow.id,
          title: {
            hi: 'बाहरी कृषि स्रोत खोज अभी सक्रिय नहीं है (Phase 4 में जोड़ी जाएगी)',
            en: 'External agricultural source retrieval not connected yet (planned next phase)',
          },
          publisher: 'AGRINEXT Transparency Record (No External Citations Retrieved)',
          source_type: 'other',
          original_url: null,
          published_date: null,
          retrieval_date: todayIso,
          excerpt: isOffline
            ? {
                hi: 'AI सेवा उपलब्ध न होने के कारण यह सामान्य ऑफ़लाइन मार्गदर्शन है। जब बाहरी कृषि खोज जुड़ेगी, तब ICAR, कृषि विश्वविद्यालय और KVK के असली लिंक और तिथियां यहां दिखेंगी।',
                en: 'The AI service was unavailable, so this is general offline guidance. Real ICAR, Agricultural University, and KVK links and dates will appear once external retrieval is added.',
              }
            : {
                hi: 'यह रिपोर्ट OpenRouter AI की प्रारंभिक व्याख्या है। जब बाहरी कृषि खोज जुड़ेगी, तब ICAR, कृषि विश्वविद्यालय और KVK के असली लिंक और तिथियां यहां दिखेंगी।',
                en: 'This report contains preliminary AI interpretation from OpenRouter. Real ICAR, Agricultural University, and KVK links and dates will appear once external retrieval is added.',
              },
          is_demo_reference: true,
          freshness_status: 'demo',
        },
      ])
      .select(
        'id, title, publisher, source_type, original_url, published_date, retrieval_date, excerpt, is_demo_reference, freshness_status',
      );

    const mappedSources = Array.isArray(insertedSources)
      ? insertedSources.map((s) => ({
          id: s.id,
          title: s.title,
          publisher: s.publisher,
          sourceType: s.source_type,
          originalUrl: s.original_url,
          publishedDate: s.published_date,
          retrievalDate: s.retrieval_date,
          excerpt: s.excerpt,
          isDemoReference: s.is_demo_reference,
          freshnessStatus: s.freshness_status,
        }))
      : [];

    return jsonResponse(
      {
        status: 'completed',
        researchEnabled: false,
        report: {
          id: savedRow.id,
          createdAt: savedRow.created_at,
          updatedAt: savedRow.updated_at,
          status: 'completed',
          mode: isOffline ? 'demo' : 'live',
          cropId,
          cropNameCustom: cropId === 'other' ? cropNameCustom || undefined : undefined,
          cropStage,
          stateName,
          districtName,
          villageName: villageName || undefined,
          symptoms,
          customProblem,
          photoStoragePath: photoStoragePath ?? undefined,
          inputMethod,
          title: validated.title,
          shortSummary: validated.shortSummary,
          keyFinding: validated.keyFinding,
          keyFindingBullets: validated.keyFindingBullets,
          supportedFacts,
          possibleExplanations: validated.possibleExplanations,
          uncertainties: validated.uncertainties,
          sourceAgreementNote,
          safeNextSteps: validated.safeNextSteps,
          precautions: validated.precautions,
          expertGuidance: validated.expertGuidance,
          sources: mappedSources,
          followUps: [],
        },
      },
      200,
      corsHeaders,
    );
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'AbortError';
    const msg = isTimeout
      ? 'AI request timed out. Please try again.'
      : 'Failed to reach OpenRouter AI service.';
    await markQueryFailed(adminClient, user.id, queryId, msg);
    return jsonResponse({ error: msg }, isTimeout ? 504 : 502, corsHeaders);
  }
});
