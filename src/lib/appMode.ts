import type { AppMode } from '../types/agrinext';

export type AppModeReason =
  | 'supabase_not_configured'
  | 'guest_session'
  | 'analyze_function_unverified'
  | 'analyze_function_unavailable'
  | 'live_ready';

export interface AppModeInput {
  isSupabaseConfigured: boolean;
  isAuthenticated: boolean;
  /**
   * True only after the server-side analyze-crop function has been verified
   * as configured and reachable. Defaults to false so the app never claims
   * live AI/research mode prematurely.
   */
  isAnalyzeFunctionReady: boolean;
  analyzeFunctionUnavailable?: boolean;
}

export interface AppModeState {
  mode: AppMode;
  reason: AppModeReason;
  isSupabaseConfigured: boolean;
  isAuthenticated: boolean;
  isAnalyzeFunctionReady: boolean;
}

export function resolveAppModeState(input: AppModeInput): AppModeState {
  const {
    isSupabaseConfigured,
    isAuthenticated,
    isAnalyzeFunctionReady,
    analyzeFunctionUnavailable = false,
  } = input;

  if (!isSupabaseConfigured) {
    return {
      mode: 'demo',
      reason: 'supabase_not_configured',
      isSupabaseConfigured,
      isAuthenticated,
      isAnalyzeFunctionReady: false,
    };
  }

  if (!isAuthenticated) {
    return {
      mode: 'demo',
      reason: 'guest_session',
      isSupabaseConfigured,
      isAuthenticated,
      isAnalyzeFunctionReady: false,
    };
  }

  if (!isAnalyzeFunctionReady) {
    return {
      mode: 'authenticated_db_only',
      reason: analyzeFunctionUnavailable
        ? 'analyze_function_unavailable'
        : 'analyze_function_unverified',
      isSupabaseConfigured,
      isAuthenticated,
      isAnalyzeFunctionReady: false,
    };
  }

  return {
    mode: 'live',
    reason: 'live_ready',
    isSupabaseConfigured,
    isAuthenticated,
    isAnalyzeFunctionReady: true,
  };
}
