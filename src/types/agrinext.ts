export type Language = 'hi' | 'en';

export interface LocalizedText {
  hi: string;
  en: string;
}

export type CropId =
  | 'tomato'
  | 'wheat'
  | 'rice'
  | 'cotton'
  | 'mustard'
  | 'other'
  | 'unknown';

export type CropStage =
  | 'seedling'
  | 'vegetative'
  | 'flowering'
  | 'fruiting'
  | 'maturity'
  | 'unknown';

export type AppMode = 'demo' | 'authenticated_db_only' | 'live';

export type ReportStatus = 'pending' | 'completed' | 'needs_review' | 'demo' | 'failed';

export type EvidenceType = 'source_supported' | 'ai_interpretation' | 'unverified';

export interface CropOption {
  id: CropId;
  label: LocalizedText;
  sublabel: string;
  commonSymptoms: SymptomOption[];
}

export interface SymptomOption {
  id: string;
  label: LocalizedText;
  icon: 'spots' | 'yellow' | 'insects' | 'wilting' | 'curl' | 'stunted' | 'fruit' | 'other';
}

export interface StageOption {
  id: CropStage;
  label: LocalizedText;
}

export interface DistrictOption {
  id: string;
  state: LocalizedText;
  district: LocalizedText;
  kvkName: LocalizedText;
}

export interface ReportSource {
  id: string;
  title: LocalizedText;
  publisher: string;
  sourceType: 'icar' | 'university' | 'kvk' | 'imd' | 'other';
  /** Null in demo mode so no URL is ever invented. */
  originalUrl: string | null;
  /** Null in demo mode so no publication date is ever invented. */
  publishedDate: string | null;
  retrievalDate: string;
  excerpt: LocalizedText;
  isDemoReference: boolean;
  freshnessStatus: 'demo' | 'recent' | 'older' | 'unknown';
}

export interface PossibleExplanation {
  label: LocalizedText;
  detail: LocalizedText;
  evidenceType: EvidenceType;
  certainty: 'low' | 'moderate';
}

export interface FollowUpItem {
  id: string;
  createdAt: string;
  message: string;
  author: 'farmer' | 'system';
  responseNote?: LocalizedText;
}

export interface CropReport {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: ReportStatus;
  mode: 'demo' | 'live';
  cropId: CropId;
  cropNameCustom?: string;
  cropStage: CropStage;
  stateName: string;
  districtName: string;
  villageName?: string;
  symptoms: string[];
  customProblem: string;
  /** Local preview / demo data URL (kept for demo mode & localStorage compatibility). */
  photoDataUrl?: string;
  photoFileName?: string;
  /** Private Supabase Storage object path (`<user_id>/<filename>`) for live mode. */
  photoStoragePath?: string;
  /** Temporary signed URL resolved at runtime for displaying private storage photos. */
  photoSignedUrl?: string;
  /** Safe, non-secret error message shown when status is 'failed'. */
  errorMessage?: string;
  inputMethod: 'tap' | 'text' | 'voice';
  title: LocalizedText;
  shortSummary: LocalizedText;
  keyFinding: LocalizedText;
  keyFindingBullets: LocalizedText[];
  supportedFacts: LocalizedText[];
  possibleExplanations: PossibleExplanation[];
  uncertainties: LocalizedText[];
  sourceAgreementNote: LocalizedText;
  safeNextSteps: LocalizedText[];
  precautions: LocalizedText[];
  expertGuidance: LocalizedText;
  sources: ReportSource[];
  followUps: FollowUpItem[];
}

export interface FarmProfile {
  id?: string;
  farmerName: string;
  primaryCrop: CropId;
  customCropName?: string;
  cropStage: CropStage;
  stateName: string;
  districtName: string;
  villageName: string;
  isDemoProfile: boolean;
}

export interface NewQueryInput {
  cropId: CropId;
  cropNameCustom?: string;
  cropStage: CropStage;
  symptoms: string[];
  customProblem: string;
  photoDataUrl?: string;
  photoFileName?: string;
  photoFile?: File;
  photoStoragePath?: string;
  stateName: string;
  districtName: string;
  villageName?: string;
  inputMethod: 'tap' | 'text' | 'voice';
}
