import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  addFollowUpToReport,
  loadAllReports,
  loadFarmProfile,
  saveFarmProfile,
} from '../services/agrinextService';
import {
  analyzeCropWithOpenRouter,
  checkAnalyzeFunctionStatus,
  createPendingCropQuery,
  fetchUserAndFarmProfile,
  fetchUserReportById,
  fetchUserReports,
  insertFollowUp,
  saveReportToSupabase,
  uploadCropPhoto,
  upsertUserAndFarmProfile,
  upsertUserLanguage,
} from '../services/supabaseRepository';
import { buildDemoReport } from '../data/demoReports';
import { DEFAULT_FARM_PROFILE } from '../data/catalog';
import { useAuth } from '../hooks/useAuth';
import { resolveAppModeState, type AppModeState } from '../lib/appMode';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { UI_TEXT } from '../lib/i18n';
import type { CropReport, FarmProfile, FollowUpItem, Language, NewQueryInput } from '../types/agrinext';

interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface SubmitQueryResult {
  report: CropReport;
  warning?: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof UI_TEXT)[Language];
  appMode: AppModeState['mode'];
  appModeState: AppModeState;
  setAnalyzeFunctionReady: (ready: boolean, unavailable?: boolean) => void;
  /** True only when appMode === 'live' (configured, authenticated, and Edge Function verified). */
  isLiveBackend: boolean;
  // Auth
  user: User | null;
  authLoading: boolean;
  isAuthenticated: boolean;
  isSupabaseConfigured: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  // Data state
  dataLoading: boolean;
  dataError: string | null;
  syncWarning: string | null;
  clearSyncWarning: () => void;
  profile: FarmProfile;
  updateProfile: (next: FarmProfile) => Promise<FarmProfile>;
  reports: CropReport[];
  submitQuery: (input: NewQueryInput) => Promise<SubmitQueryResult>;
  addFollowUp: (reportId: string, message: string) => Promise<FollowUpItem>;
  refreshReports: () => Promise<void>;
  loadSingleReport: (reportId: string) => Promise<CropReport | null>;
}

const LANG_KEY = 'agrinext_lang';
const REPORTS_STORAGE_KEY = 'agrinext_demo_reports_v1';

const AppContext = createContext<AppContextValue | null>(null);

function saveLocalReport(report: CropReport): CropReport[] {
  const existing = loadAllReports();
  const updated = [report, ...existing];
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in demo mode
  }
  return updated;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'hi';
  });

  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [analyzeFunctionReady, setAnalyzeReadyState] = useState(false);
  const [analyzeFunctionUnavailable, setAnalyzeUnavailableState] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [profile, setProfile] = useState<FarmProfile>(() => loadFarmProfile());
  const [reports, setReports] = useState<CropReport[]>(() => loadAllReports());
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);

  const setLang = useCallback(
    (next: Language) => {
      setLangState(next);
      localStorage.setItem(LANG_KEY, next);
      if (isAuthenticated && user) {
        upsertUserLanguage(user.id, next).catch(() => {
          // Non-blocking preference sync
        });
      }
    },
    [isAuthenticated, user],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setAnalyzeFunctionReady = useCallback((ready: boolean, unavailable = false) => {
    setAnalyzeReadyState(ready);
    setAnalyzeUnavailableState(unavailable);
  }, []);

  const appModeState = resolveAppModeState({
    isSupabaseConfigured,
    isAuthenticated,
    isAnalyzeFunctionReady: analyzeFunctionReady,
    analyzeFunctionUnavailable,
  });
  const appMode = appModeState.mode;

  // Load cloud data when authenticated; revert cleanly to demo localStorage when signed out.
  useEffect(() => {
    let cancelled = false;

    async function syncForSession() {
      if (!isSupabaseConfigured || !isAuthenticated || !user) {
        setProfile(loadFarmProfile());
        setReports(loadAllReports());
        setAnalyzeFunctionReady(false, false);
        setDataError(null);
        setSyncWarning(null);
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      setDataError(null);
      try {
        const [{ profile: cloudProfile, preferredLanguage }, cloudReports, fnStatus] =
          await Promise.all([
            fetchUserAndFarmProfile(user.id),
            fetchUserReports(user.id),
            checkAnalyzeFunctionStatus(),
          ]);

        if (cancelled) return;
        setProfile(cloudProfile);
        setReports(cloudReports);
        setAnalyzeFunctionReady(fnStatus === 'ready', fnStatus === 'unavailable');
        if (preferredLanguage === 'hi' || preferredLanguage === 'en') {
          setLangState(preferredLanguage);
          localStorage.setItem(LANG_KEY, preferredLanguage);
        }
      } catch (err) {
        if (cancelled) return;
        setProfile({ ...DEFAULT_FARM_PROFILE, isDemoProfile: false, farmerName: '' });
        setReports([]);
        setDataError(
          err instanceof Error
            ? err.message
            : 'Could not load your saved data from Supabase.',
        );
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    }

    if (!authLoading) {
      syncForSession();
    }

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, user]);

  const signInWithEmail = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName?: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured.' };
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName?.trim() || '',
            preferred_language: lang,
          },
        },
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      const needsEmailConfirmation = Boolean(data.user && !data.session);
      return { ok: true, needsEmailConfirmation };
    },
    [lang],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(loadFarmProfile());
    setReports(loadAllReports());
    setDataError(null);
    setSyncWarning(null);
  }, []);

  const refreshReports = useCallback(async () => {
    if (isAuthenticated && user) {
      setDataLoading(true);
      setDataError(null);
      try {
        const cloudReports = await fetchUserReports(user.id);
        setReports(cloudReports);
      } catch (err) {
        setDataError(
          err instanceof Error ? err.message : 'Could not refresh reports from Supabase.',
        );
      } finally {
        setDataLoading(false);
      }
      return;
    }
    setReports(loadAllReports());
  }, [isAuthenticated, user]);

  const loadSingleReport = useCallback(
    async (reportId: string): Promise<CropReport | null> => {
      if (isAuthenticated && user) {
        const found = await fetchUserReportById(user.id, reportId);
        if (found) {
          setReports((prev) => {
            const exists = prev.some((r) => r.id === found.id);
            return exists ? prev.map((r) => (r.id === found.id ? found : r)) : [found, ...prev];
          });
        }
        return found;
      }
      return loadAllReports().find((r) => r.id === reportId) ?? null;
    },
    [isAuthenticated, user],
  );

  const updateProfile = useCallback(
    async (next: FarmProfile): Promise<FarmProfile> => {
      if (isAuthenticated && user) {
        const saved = await upsertUserAndFarmProfile(user.id, next, lang);
        setProfile(saved);
        return saved;
      }
      const saved = saveFarmProfile(next);
      setProfile(saved);
      return saved;
    },
    [isAuthenticated, lang, user],
  );

  const submitQuery = useCallback(
    async (input: NewQueryInput): Promise<SubmitQueryResult> => {
      if (isAuthenticated && user) {
        let photoStoragePath: string | undefined;
        let photoSignedUrl: string | undefined;

        if (input.photoFile) {
          const uploaded = await uploadCropPhoto(user.id, input.photoFile);
          photoStoragePath = uploaded.path;
          photoSignedUrl = uploaded.signedUrl;
        }

        // Phase 3: Use server-side OpenRouter Edge Function only when verified ready.
        if (appMode === 'live') {
          const pendingQueryId = await createPendingCropQuery(user.id, {
            farmProfileId: profile.id,
            cropId: input.cropId,
            cropNameCustom: input.cropNameCustom,
            cropStage: input.cropStage,
            symptoms: input.symptoms,
            customProblem: input.customProblem,
            stateName: input.stateName,
            districtName: input.districtName,
            villageName: input.villageName,
            inputMethod: input.inputMethod,
            photoStoragePath,
          });

          try {
            const liveReport = await analyzeCropWithOpenRouter({
              queryId: pendingQueryId,
              farmProfileId: profile.id,
              cropId: input.cropId,
              cropNameCustom: input.cropNameCustom,
              cropStage: input.cropStage,
              symptoms: input.symptoms,
              customProblem: input.customProblem,
              stateName: input.stateName,
              districtName: input.districtName,
              villageName: input.villageName,
              inputMethod: input.inputMethod,
              photoStoragePath,
            });

            const finalReport: CropReport = {
              ...liveReport,
              photoSignedUrl: liveReport.photoSignedUrl ?? photoSignedUrl,
            };

            setReports((prev) => [finalReport, ...prev.filter((r) => r.id !== finalReport.id)]);
            setSyncWarning(null);
            return { report: finalReport };
          } catch (err) {
            // Refresh reports so any status='failed' row stays accurate in Supabase state.
            void fetchUserReports(user.id)
              .then((cloudReports) => setReports(cloudReports))
              .catch(() => {});
            throw err;
          }
        }

        // Authenticated DB-only mode: keep Phase 2 clearly-labelled demo persistence.
        const baseReport = buildDemoReport(input);
        const { report: savedReport, warning } = await saveReportToSupabase(
          user.id,
          profile.id,
          {
            ...baseReport,
            photoStoragePath,
            photoSignedUrl,
            photoDataUrl: undefined,
          },
        );

        const finalReport: CropReport = {
          ...savedReport,
          photoSignedUrl: savedReport.photoSignedUrl ?? photoSignedUrl,
        };

        setReports((prev) => [finalReport, ...prev]);
        setSyncWarning(warning ?? null);
        return { report: finalReport, warning };
      }

      // Guest / Demo Mode: persist strictly to localStorage.
      const baseReport = buildDemoReport(input);
      const updated = saveLocalReport(baseReport);
      setReports(updated);
      return { report: baseReport };
    },
    [appMode, isAuthenticated, profile.id, user],
  );

  const addFollowUp = useCallback(
    async (reportId: string, message: string): Promise<FollowUpItem> => {
      if (isAuthenticated && user) {
        const savedFollowUp = await insertFollowUp(user.id, reportId, message);
        setReports((prev) =>
          prev.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  updatedAt: savedFollowUp.createdAt,
                  followUps: [...r.followUps, savedFollowUp],
                }
              : r,
          ),
        );
        return savedFollowUp;
      }

      const updated = addFollowUpToReport(reportId, message);
      if (!updated) {
        throw new Error('Could not save follow-up locally.');
      }
      setReports(loadAllReports());
      return updated.followUps[updated.followUps.length - 1];
    },
    [isAuthenticated, user],
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: UI_TEXT[lang],
        appMode,
        appModeState,
        setAnalyzeFunctionReady,
        isLiveBackend: appMode === 'live',
        user,
        authLoading,
        isAuthenticated,
        isSupabaseConfigured,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        signInWithEmail,
        signUpWithEmail,
        signOut,
        dataLoading,
        dataError,
        syncWarning,
        clearSyncWarning: () => setSyncWarning(null),
        profile,
        updateProfile,
        reports,
        submitQuery,
        addFollowUp,
        refreshReports,
        loadSingleReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
