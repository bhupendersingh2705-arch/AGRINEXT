import { supabase } from '../lib/supabase';
import { DEFAULT_FARM_PROFILE } from '../data/catalog';
import type {
  CropId,
  CropReport,
  CropStage,
  FarmProfile,
  FollowUpItem,
  Language,
  LocalizedText,
  PossibleExplanation,
  ReportSource,
  ReportStatus,
} from '../types/agrinext';

const PHOTO_BUCKET = 'crop-photos';
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const SIGNED_URL_TTL_SECONDS = 3600;

interface UserProfileRow {
  id: string;
  display_name: string;
  preferred_language: Language;
}

interface FarmProfileRow {
  id: string;
  user_id: string;
  primary_crop: CropId;
  custom_crop_name: string | null;
  crop_stage: CropStage | null;
  state_name: string | null;
  district_name: string | null;
  village_name: string | null;
}

interface ReportSourceRow {
  id: string;
  query_id: string;
  title: LocalizedText;
  publisher: string;
  source_type: ReportSource['sourceType'];
  original_url: string | null;
  published_date: string | null;
  retrieval_date: string;
  excerpt: LocalizedText;
  is_demo_reference: boolean;
  freshness_status: ReportSource['freshnessStatus'];
}

interface FollowUpRow {
  id: string;
  query_id: string;
  user_id: string;
  author: 'farmer' | 'system';
  message: string;
  response_note: LocalizedText | null;
  created_at: string;
}

interface CropQueryRow {
  id: string;
  user_id: string;
  farm_profile_id: string | null;
  crop_id: CropId;
  custom_crop_name: string | null;
  crop_stage: CropStage;
  state_name: string;
  district_name: string;
  village_name: string;
  symptoms: string[];
  problem_description: string;
  input_method: 'tap' | 'text' | 'voice';
  photo_storage_path: string | null;
  status: ReportStatus;
  mode: 'demo' | 'live';
  error_message: string | null;
  report_title: LocalizedText;
  short_summary: LocalizedText;
  key_finding: LocalizedText;
  key_finding_bullets: LocalizedText[];
  supported_facts: LocalizedText[];
  possible_explanations: PossibleExplanation[];
  uncertainties: LocalizedText[];
  source_agreement_note: LocalizedText;
  safe_next_steps: LocalizedText[];
  precautions: LocalizedText[];
  expert_guidance: LocalizedText;
  created_at: string;
  updated_at: string;
  report_sources?: ReportSourceRow[];
  follow_ups?: FollowUpRow[];
}

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

function mapSourceRow(row: ReportSourceRow): ReportSource {
  return {
    id: row.id,
    title: row.title,
    publisher: row.publisher,
    sourceType: row.source_type,
    originalUrl: row.original_url,
    publishedDate: row.published_date,
    retrievalDate: row.retrieval_date,
    excerpt: row.excerpt,
    isDemoReference: row.is_demo_reference,
    freshnessStatus: row.freshness_status,
  };
}

function mapFollowUpRow(row: FollowUpRow): FollowUpItem {
  return {
    id: row.id,
    createdAt: row.created_at,
    message: row.message,
    author: row.author,
    responseNote: row.response_note ?? undefined,
  };
}

function mapQueryRow(row: CropQueryRow, photoSignedUrl?: string): CropReport {
  const sources = Array.isArray(row.report_sources) ? row.report_sources.map(mapSourceRow) : [];
  const followUps = Array.isArray(row.follow_ups)
    ? [...row.follow_ups]
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        .map(mapFollowUpRow)
    : [];

  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status,
    mode: row.mode,
    cropId: row.crop_id,
    cropNameCustom: row.custom_crop_name ?? undefined,
    cropStage: row.crop_stage,
    stateName: row.state_name,
    districtName: row.district_name,
    villageName: row.village_name || undefined,
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    customProblem: row.problem_description,
    photoStoragePath: row.photo_storage_path ?? undefined,
    photoSignedUrl,
    errorMessage: row.error_message ?? undefined,
    inputMethod: row.input_method,
    title: row.report_title,
    shortSummary: row.short_summary,
    keyFinding: row.key_finding,
    keyFindingBullets: Array.isArray(row.key_finding_bullets) ? row.key_finding_bullets : [],
    supportedFacts: Array.isArray(row.supported_facts) ? row.supported_facts : [],
    possibleExplanations: Array.isArray(row.possible_explanations) ? row.possible_explanations : [],
    uncertainties: Array.isArray(row.uncertainties) ? row.uncertainties : [],
    sourceAgreementNote: row.source_agreement_note,
    safeNextSteps: Array.isArray(row.safe_next_steps) ? row.safe_next_steps : [],
    precautions: Array.isArray(row.precautions) ? row.precautions : [],
    expertGuidance: row.expert_guidance,
    sources,
    followUps,
  };
}

export async function fetchUserAndFarmProfile(
  userId: string,
): Promise<{ profile: FarmProfile; preferredLanguage?: Language }> {
  const client = ensureClient();

  const [userRes, farmRes] = await Promise.all([
    client
      .from('user_profiles')
      .select('id, display_name, preferred_language')
      .eq('id', userId)
      .maybeSingle<UserProfileRow>(),
    client
      .from('farm_profiles')
      .select('id, user_id, primary_crop, custom_crop_name, crop_stage, state_name, district_name, village_name')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<FarmProfileRow>(),
  ]);

  if (userRes.error) {
    throw new Error(`Could not load user profile: ${userRes.error.message}`);
  }
  if (farmRes.error) {
    throw new Error(`Could not load farm profile: ${farmRes.error.message}`);
  }

  const userRow = userRes.data;
  const farmRow = farmRes.data;

  const profile: FarmProfile = {
    id: farmRow?.id,
    farmerName: userRow?.display_name ?? '',
    primaryCrop: farmRow?.primary_crop ?? DEFAULT_FARM_PROFILE.primaryCrop,
    customCropName: farmRow?.custom_crop_name ?? undefined,
    cropStage: farmRow?.crop_stage ?? DEFAULT_FARM_PROFILE.cropStage,
    stateName: farmRow?.state_name ?? DEFAULT_FARM_PROFILE.stateName,
    districtName: farmRow?.district_name ?? DEFAULT_FARM_PROFILE.districtName,
    villageName: farmRow?.village_name ?? '',
    isDemoProfile: false,
  };

  return {
    profile,
    preferredLanguage: userRow?.preferred_language,
  };
}

export async function upsertUserLanguage(userId: string, lang: Language): Promise<void> {
  const client = ensureClient();
  const { error } = await client
    .from('user_profiles')
    .upsert({ id: userId, preferred_language: lang }, { onConflict: 'id' });
  if (error) {
    throw new Error(`Could not update language preference: ${error.message}`);
  }
}

export async function upsertUserAndFarmProfile(
  userId: string,
  profile: FarmProfile,
  preferredLanguage: Language,
): Promise<FarmProfile> {
  const client = ensureClient();

  const { error: userError } = await client.from('user_profiles').upsert(
    {
      id: userId,
      display_name: profile.farmerName.trim(),
      preferred_language: preferredLanguage,
    },
    { onConflict: 'id' },
  );
  if (userError) {
    throw new Error(`Could not save user profile: ${userError.message}`);
  }

  const farmPayload = {
    user_id: userId,
    primary_crop: profile.primaryCrop,
    custom_crop_name: profile.primaryCrop === 'other' ? profile.customCropName?.trim() || null : null,
    crop_stage: profile.cropStage,
    state_name: profile.stateName.trim(),
    district_name: profile.districtName.trim(),
    village_name: profile.villageName.trim(),
  };

  let savedFarmId = profile.id;

  if (savedFarmId) {
    const { data, error } = await client
      .from('farm_profiles')
      .update(farmPayload)
      .eq('id', savedFarmId)
      .eq('user_id', userId)
      .select('id')
      .single<{ id: string }>();

    if (error) {
      throw new Error(`Could not update farm profile: ${error.message}`);
    }
    savedFarmId = data.id;
  } else {
    // Check if an existing row already exists for this user to avoid duplicates.
    const { data: existing, error: findError } = await client
      .from('farm_profiles')
      .select('id')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle<{ id: string }>();

    if (findError) {
      throw new Error(`Could not check existing farm profile: ${findError.message}`);
    }

    if (existing?.id) {
      const { error: updateError } = await client
        .from('farm_profiles')
        .update(farmPayload)
        .eq('id', existing.id)
        .eq('user_id', userId);
      if (updateError) {
        throw new Error(`Could not update farm profile: ${updateError.message}`);
      }
      savedFarmId = existing.id;
    } else {
      const { data: inserted, error: insertError } = await client
        .from('farm_profiles')
        .insert(farmPayload)
        .select('id')
        .single<{ id: string }>();
      if (insertError) {
        throw new Error(`Could not create farm profile: ${insertError.message}`);
      }
      savedFarmId = inserted.id;
    }
  }

  return {
    ...profile,
    id: savedFarmId,
    isDemoProfile: false,
  };
}

export async function uploadCropPhoto(
  userId: string,
  file: File,
): Promise<{ path: string; signedUrl?: string }> {
  const client = ensureClient();

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Only JPEG, PNG, or WebP images are allowed for cloud upload.');
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error('Photo must be smaller than 5 MB.');
  }

  const ext =
    file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `${userId}/${safeName}`;

  const { error: uploadError } = await client.storage
    .from(PHOTO_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Photo upload failed: ${uploadError.message}`);
  }

  const signedUrl = await getSignedCropPhotoUrl(path);
  return { path, signedUrl };
}

export async function getSignedCropPhotoUrl(path: string): Promise<string | undefined> {
  if (!supabase || !path) return undefined;
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    return undefined;
  }
  return data.signedUrl;
}

const QUERY_SELECT = `
  id, user_id, farm_profile_id, crop_id, custom_crop_name, crop_stage,
  state_name, district_name, village_name, symptoms, problem_description,
  input_method, photo_storage_path, status, mode, error_message,
  report_title, short_summary, key_finding, key_finding_bullets,
  supported_facts, possible_explanations, uncertainties,
  source_agreement_note, safe_next_steps, precautions, expert_guidance,
  created_at, updated_at,
  report_sources (
    id, query_id, title, publisher, source_type, original_url,
    published_date, retrieval_date, excerpt, is_demo_reference, freshness_status
  ),
  follow_ups (
    id, query_id, user_id, author, message, response_note, created_at
  )
`;

export async function fetchUserReports(userId: string): Promise<CropReport[]> {
  const client = ensureClient();
  const { data, error } = await client
    .from('crop_queries')
    .select(QUERY_SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Could not load saved reports: ${error.message}`);
  }

  const rows = (data ?? []) as unknown as CropQueryRow[];
  return Promise.all(
    rows.map(async (row) => {
      const signedUrl = row.photo_storage_path
        ? await getSignedCropPhotoUrl(row.photo_storage_path)
        : undefined;
      return mapQueryRow(row, signedUrl);
    }),
  );
}

export async function fetchUserReportById(
  userId: string,
  reportId: string,
): Promise<CropReport | null> {
  const client = ensureClient();
  const { data, error } = await client
    .from('crop_queries')
    .select(QUERY_SELECT)
    .eq('id', reportId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load report: ${error.message}`);
  }
  if (!data) return null;

  const row = data as unknown as CropQueryRow;
  const signedUrl = row.photo_storage_path
    ? await getSignedCropPhotoUrl(row.photo_storage_path)
    : undefined;
  return mapQueryRow(row, signedUrl);
}

export async function saveReportToSupabase(
  userId: string,
  farmProfileId: string | undefined,
  report: CropReport,
): Promise<{ report: CropReport; warning?: string }> {
  const client = ensureClient();

  const { data: insertedQuery, error: insertError } = await client
    .from('crop_queries')
    .insert({
      user_id: userId,
      farm_profile_id: farmProfileId ?? null,
      crop_id: report.cropId,
      custom_crop_name: report.cropNameCustom ?? null,
      crop_stage: report.cropStage,
      state_name: report.stateName,
      district_name: report.districtName,
      village_name: report.villageName ?? '',
      symptoms: report.symptoms,
      problem_description: report.customProblem,
      input_method: report.inputMethod,
      photo_storage_path: report.photoStoragePath ?? null,
      // Phase 2 saves clearly-labelled demo guidance until Phase 3 wires live AI/research.
      status: 'demo',
      mode: 'demo',
      report_title: report.title,
      short_summary: report.shortSummary,
      key_finding: report.keyFinding,
      key_finding_bullets: report.keyFindingBullets,
      supported_facts: report.supportedFacts,
      possible_explanations: report.possibleExplanations,
      uncertainties: report.uncertainties,
      source_agreement_note: report.sourceAgreementNote,
      safe_next_steps: report.safeNextSteps,
      precautions: report.precautions,
      expert_guidance: report.expertGuidance,
    })
    .select('id, created_at, updated_at')
    .single<{ id: string; created_at: string; updated_at: string }>();

  if (insertError) {
    throw new Error(`Could not save crop query to Supabase: ${insertError.message}`);
  }

  let savedSources: ReportSource[] = [];
  let warning: string | undefined;

  if (report.sources.length > 0) {
    const sourceRows = report.sources.map((src) => ({
      query_id: insertedQuery.id,
      title: src.title,
      publisher: src.publisher,
      source_type: src.sourceType,
      // Strictly null for user-saved demo references so nothing is ever fabricated.
      original_url: null,
      published_date: null,
      retrieval_date: src.retrievalDate,
      excerpt: src.excerpt,
      is_demo_reference: true,
      freshness_status: 'demo' as const,
    }));

    const { data: insertedSources, error: srcError } = await client
      .from('report_sources')
      .insert(sourceRows)
      .select(
        'id, query_id, title, publisher, source_type, original_url, published_date, retrieval_date, excerpt, is_demo_reference, freshness_status',
      );

    if (srcError) {
      warning =
        'Report saved to Supabase, but demo reference sources could not be saved. Apply migration 003_report_sources_demo_insert.sql to enable saving demo source records.';
    } else if (insertedSources) {
      savedSources = (insertedSources as ReportSourceRow[]).map(mapSourceRow);
    }
  }

  const savedReport: CropReport = {
    ...report,
    id: insertedQuery.id,
    createdAt: insertedQuery.created_at,
    updatedAt: insertedQuery.updated_at,
    status: 'demo',
    mode: 'demo',
    sources: savedSources.length > 0 ? savedSources : report.sources,
    followUps: [],
  };

  return { report: savedReport, warning };
}

export async function insertFollowUp(
  userId: string,
  reportId: string,
  message: string,
): Promise<FollowUpItem> {
  const client = ensureClient();

  const { data, error } = await client
    .from('follow_ups')
    .insert({
      query_id: reportId,
      user_id: userId,
      author: 'farmer',
      message: message.trim(),
      response_note: null,
    })
    .select('id, query_id, user_id, author, message, response_note, created_at')
    .single<FollowUpRow>();

  if (error) {
    throw new Error(`Could not save follow-up: ${error.message}`);
  }

  return mapFollowUpRow(data);
}

export type AnalyzeFunctionStatus = 'ready' | 'unconfigured' | 'unavailable';

export async function checkAnalyzeFunctionStatus(): Promise<AnalyzeFunctionStatus> {
  if (!supabase) return 'unavailable';
  try {
    const { data, error } = await supabase.functions.invoke('analyze-crop', {
      body: { action: 'status' },
    });
    if (error || !data || typeof data !== 'object') {
      return 'unavailable';
    }
    const status = (data as { status?: string }).status;
    if (status === 'ready') return 'ready';
    if (status === 'unconfigured') return 'unconfigured';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

export interface AnalyzeCropInput {
  queryId?: string;
  farmProfileId?: string;
  cropId: CropId;
  cropNameCustom?: string;
  cropStage: CropStage;
  symptoms: string[];
  customProblem: string;
  stateName: string;
  districtName: string;
  villageName?: string;
  inputMethod: 'tap' | 'text' | 'voice';
  photoStoragePath?: string;
}

export async function createPendingCropQuery(
  userId: string,
  input: AnalyzeCropInput,
): Promise<string> {
  const client = ensureClient();
  const placeholderTitle: LocalizedText = {
    hi: 'विश्लेषण जारी है...',
    en: 'Analysis in progress...',
  };

  const { data, error } = await client
    .from('crop_queries')
    .insert({
      user_id: userId,
      farm_profile_id: input.farmProfileId ?? null,
      crop_id: input.cropId,
      custom_crop_name: input.cropId === 'other' ? input.cropNameCustom?.trim() || null : null,
      crop_stage: input.cropStage,
      state_name: input.stateName,
      district_name: input.districtName,
      village_name: input.villageName ?? '',
      symptoms: input.symptoms,
      problem_description: input.customProblem,
      input_method: input.inputMethod,
      photo_storage_path: input.photoStoragePath ?? null,
      status: 'pending',
      mode: 'live',
      report_title: placeholderTitle,
    })
    .select('id')
    .single<{ id: string }>();

  if (error) {
    throw new Error(`Could not create crop query: ${error.message}`);
  }
  return data.id;
}

export async function analyzeCropWithOpenRouter(input: AnalyzeCropInput): Promise<CropReport> {
  const client = ensureClient();

  const { data, error } = await client.functions.invoke('analyze-crop', {
    body: {
      action: 'analyze',
      ...input,
    },
  });

  if (error) {
    // Try extracting the JSON error message sent by the Edge Function when available.
    const message =
      (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : null) ||
      error.message ||
      'AI analysis failed. Please try again.';
    throw new Error(message);
  }

  if (!data || typeof data !== 'object' || !('report' in data)) {
    throw new Error('AI service returned an unexpected response.');
  }

  const report = (data as { report?: CropReport }).report;
  if (!report || !report.id || !report.keyFinding?.en || !report.keyFinding?.hi) {
    throw new Error('AI report payload was incomplete.');
  }

  return report;
}
