import { DEFAULT_FARM_PROFILE } from '../data/catalog';
import { INITIAL_DEMO_REPORTS, buildDemoReport } from '../data/demoReports';
import { analyzeFunctionUrl, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CropReport, FarmProfile, FollowUpItem, NewQueryInput } from '../types/agrinext';

const REPORTS_STORAGE_KEY = 'agrinext_demo_reports_v1';
const PROFILE_STORAGE_KEY = 'agrinext_demo_profile_v1';

function readLocalReports(): CropReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_REPORTS;
    const parsed = JSON.parse(raw) as CropReport[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DEMO_REPORTS;
  } catch {
    return INITIAL_DEMO_REPORTS;
  }
}

function writeLocalReports(reports: CropReport[]): void {
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota errors (e.g. very large photo data URL)
  }
}

export function loadFarmProfile(): FarmProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_FARM_PROFILE;
    return { ...DEFAULT_FARM_PROFILE, ...(JSON.parse(raw) as Partial<FarmProfile>) };
  } catch {
    return DEFAULT_FARM_PROFILE;
  }
}

export function saveFarmProfile(profile: FarmProfile): FarmProfile {
  const next = { ...profile, isDemoProfile: !isSupabaseConfigured };
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // noop
  }
  return next;
}

export function loadAllReports(): CropReport[] {
  return readLocalReports().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getReportById(id: string): CropReport | undefined {
  return readLocalReports().find((r) => r.id === id);
}

export async function createCropReport(input: NewQueryInput): Promise<CropReport> {
  // If Supabase Edge Function is configured and user has an active session/endpoint, attempt live call.
  if (isSupabaseConfigured && analyzeFunctionUrl && supabase) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const response = await fetch(analyzeFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sessionData.session?.access_token
            ? { Authorization: `Bearer ${sessionData.session.access_token}` }
            : {}),
        },
        body: JSON.stringify(input),
      });

      if (response.ok) {
        const payload = (await response.json()) as { report?: CropReport };
        if (payload.report) {
          const updated = [payload.report, ...readLocalReports()];
          writeLocalReports(updated);
          return payload.report;
        }
      }
    } catch {
      // Fall back gracefully to clearly labelled demo report when endpoint is unavailable.
    }
  }

  const demoReport = buildDemoReport(input);
  const updated = [demoReport, ...readLocalReports()];
  writeLocalReports(updated);
  return demoReport;
}

export function addFollowUpToReport(reportId: string, message: string): CropReport | undefined {
  const reports = readLocalReports();
  const idx = reports.findIndex((r) => r.id === reportId);
  if (idx === -1) return undefined;

  const newFollowUp: FollowUpItem = {
    id: `fu-${Date.now()}`,
    createdAt: new Date().toISOString(),
    author: 'farmer',
    message: message.trim(),
    responseNote: {
      hi: 'डेमो नोट: आपका फॉलो-अप इस ब्राउज़र में सहेजा गया है। यदि समस्या बढ़ रही हो तो कृपया नजदीकी KVK या किसान कॉल सेंटर 1800-180-1551 से संपर्क करें।',
      en: 'Demo note: Your follow-up has been saved in this browser. If symptoms worsen, please contact your nearest KVK or call 1800-180-1551.',
    },
  };

  const updatedReport: CropReport = {
    ...reports[idx],
    updatedAt: new Date().toISOString(),
    followUps: [...reports[idx].followUps, newFollowUp],
  };

  reports[idx] = updatedReport;
  writeLocalReports(reports);
  return updatedReport;
}

export function resetDemoData(): CropReport[] {
  writeLocalReports(INITIAL_DEMO_REPORTS);
  return INITIAL_DEMO_REPORTS;
}
