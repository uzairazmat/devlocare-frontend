/**
 * TypeScript mirrors of the Pydantic schemas exposed by the FastAPI backend.
 *
 * Source of truth = `app/models/request.py`, `app/models/response.py`,
 * `app/models/admin.py`. Keep these in sync when the backend contract
 * changes — `npm run typecheck` should catch most drift.
 */

// ---------------------------------------------------------------------------
// Common literals
// ---------------------------------------------------------------------------
export type Language = 'English' | 'Urdu';
export type Sex = 'Male' | 'Female' | 'Other';
export type Severity = 'mild' | 'moderate' | 'severe';
export type TriageLevel = 'self_care' | 'see_gp' | 'urgent_care';

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export interface User {
  user_id: number;
  username: string;
  email: string;
  language_pref: Language;
  age: number | null;
  sex: string | null;
  is_admin: boolean;
  is_super_admin: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
  user: User;
}

export interface RegisterBody {
  username: string;
  email: string;
  password: string;
  age?: number | null;
  sex?: Sex | null;
  language_pref?: Language;
}

export interface LoginBody {
  username_or_email: string;
  password: string;
}

export interface UpdateMeBody {
  age?: number | null;
  sex?: Sex | null;
  language_pref?: Language | null;
}

// ---------------------------------------------------------------------------
// Prediction
// ---------------------------------------------------------------------------
export interface PredictBody {
  text: string;
  age?: number | null;
  sex?: Sex | null;
  duration?: string | null;
  severity?: Severity | null;
  pregnancy?: boolean;
  chronic_disease?: string | null;
  /**
   * Existing thread id. When present, the backend appends to that
   * SymptomLog's chat_history rather than creating a new row. Pass `null`
   * (or omit) to start a fresh consultation.
   */
  log_id?: number | null;
}

/**
 * One turn in the stateful chat history maintained server-side. The backend
 * strips its internal `ml_text` field before sending these to clients.
 */
export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface CareTipsBilingual {
  en: string | null;
  ur: string | null;
}

export interface TopCondition {
  name: string;
  name_en: string;
  confidence: number;
  specialist_type: string | null;
  triage_category: TriageLevel | null;
  care_tips: CareTipsBilingual;
  red_flags: string[];
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface Explanation {
  rationale: string;
  key_symptoms: string[];
  feature_importance: FeatureImportance[];
  confidence_breakdown: string;
}

export interface PredictionResponse {
  log_id: number | null;
  language: Language;
  /**
   * When true the backend has asked a clarifying question and is awaiting
   * the next user turn — ML fields below will be empty/null and the UI
   * should keep the composer open. When false the assessment is final.
   */
  requires_followup: boolean;
  /**
   * Latest assistant question (mirrored as the last assistant turn in
   * `chat_history`). Null when `requires_followup` is false.
   */
  followup_message?: string | null;
  /** Full conversation thread, server-maintained. Always present. */
  chat_history: ChatTurn[];
  /**
   * The ML output. Optional because the follow-up branch returns without a
   * triage decision. Treat as final only when `requires_followup === false`.
   */
  top_conditions?: TopCondition[];
  triage_level?: TriageLevel | null;
  recommended_specialist?: string | null;
  care_tips?: CareTipsBilingual;
  red_flags?: string[];
  extracted_symptoms?: string[];
  explanation?: Explanation | null;
  disclaimer: string;
  /**
   * Original symptom text the user submitted. The live `/predict/text`
   * endpoint may omit it, but `GET /history/{log_id}` should always include
   * it so the history detail page can display the user's question.
   */
  raw_text?: string | null;
  /** Optional ISO timestamp (history detail). */
  created_at?: string | null;
}

// ---------------------------------------------------------------------------
// History
// ---------------------------------------------------------------------------
export interface HistoryItem {
  log_id: number;
  created_at: string;
  raw_text: string;
  main_condition: string | null;
  triage_level: TriageLevel | null;
}

export interface HistoryResponse {
  items: HistoryItem[];
  total: number;
  has_more: boolean;
  limit: number;
  offset: number;
  message: string | null;
}

export interface HistoryListQuery {
  limit: number;
  offset: number;
}

export interface HistoryExportBody {
  log_ids?: number[];
  last_n?: number;
}

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------
export interface FeedbackBody {
  log_id: number;
  helpfulness_rating: 1 | 2 | 3 | 4 | 5;
  feedback_text?: string | null;
}

export interface FeedbackResponse {
  feedback_id: number;
  log_id: number;
  user_id: number;
  helpfulness_rating: number;
  feedback_text: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface FeedbackSubmitResponse {
  message: string;
  feedback: FeedbackResponse;
}

// ---------------------------------------------------------------------------
// Admin: dashboard
// ---------------------------------------------------------------------------
export interface DashboardCounters {
  total_consultations: number;
  today_consultations: number;
  urgent_cases: number;
  average_feedback_rating: number;
  total_feedback: number;
}

export interface TopDiseaseStat {
  main_condition: string;
  count: number;
  avg_confidence: number;
}

export interface TriageDistributionStat {
  triage_level: TriageLevel | 'unknown';
  count: number;
  percentage: number;
}

export interface LanguageUsageStat {
  language: Language | 'Unknown';
  count: number;
  percentage: number;
}

export interface DashboardResponse {
  counters: DashboardCounters;
  top_diseases: TopDiseaseStat[];
  triage_distribution: TriageDistributionStat[];
  language_usage: LanguageUsageStat[];
  generated_at: string;
}

// ---------------------------------------------------------------------------
// Admin: consultations
// ---------------------------------------------------------------------------
export interface AdminConsultationListItem {
  log_id: number;
  user_id: number | null;
  username: string | null;
  main_condition: string | null;
  confidence_score: number | null;
  triage_level: string | null;
  language: string | null;
  raw_text_preview: string;
  created_at: string;
}

export interface AdminConsultationListResponse {
  items: AdminConsultationListItem[];
  total: number;
  has_more: boolean;
  limit: number;
  offset: number;
  filters: Record<string, string | null>;
}

export interface AdminTopPrediction {
  name_en: string;
  confidence: number;
  specialist_type: string | null;
}

export interface AdminShapSummary {
  rationale: string | null;
  key_symptoms: string[];
  top_features: Array<Record<string, string | number>>;
  confidence_breakdown: string | null;
}

export interface AdminConsultationDetail {
  log_id: number;
  user_id: number | null;
  username: string | null;
  raw_text: string;
  language: string | null;
  triage_level: string | null;
  triage_rule: string | null;
  extracted_symptoms: string[];
  top_predictions: AdminTopPrediction[];
  recommended_specialist: string | null;
  shap_summary: AdminShapSummary;
  created_at: string;
  feedback_rating: number | null;
  feedback_text: string | null;
}

export interface ConsultationsQuery {
  disease?: string | null;
  triage?: TriageLevel | null;
  language?: Language | null;
  limit: number;
  offset: number;
}

// ---------------------------------------------------------------------------
// Admin: feedback
// ---------------------------------------------------------------------------
export interface FeedbackAdminSummary {
  total_feedback: number;
  average_rating: number;
  positive_percentage: number;
  negative_percentage: number;
  rating_distribution: Record<string, number>;
}

export interface FeedbackAdminListItem {
  feedback_id: number;
  log_id: number;
  user_id: number;
  username: string | null;
  helpfulness_rating: number;
  feedback_text: string | null;
  main_condition: string | null;
  triage_level: string | null;
  created_at: string;
}

export interface FeedbackAdminListResponse {
  items: FeedbackAdminListItem[];
  total: number;
  has_more: boolean;
  limit: number;
  offset: number;
}

// ---------------------------------------------------------------------------
// Admin: knowledge base
// ---------------------------------------------------------------------------
export interface DiseaseKBItem {
  disease_id: number;
  name_en: string;
  name_ur: string | null;
  specialist_type: string | null;
  triage_category: TriageLevel | null;
  care_tips_en: string | null;
  care_tips_ur: string | null;
  red_flags: string | null;
  updated_at: string | null;
}

export interface DiseaseKBListResponse {
  items: DiseaseKBItem[];
  total: number;
  has_more: boolean;
  limit: number;
  offset: number;
}

export interface KbCreateBody {
  name_en: string;
  name_ur?: string | null;
  specialist_type?: string | null;
  triage_category?: TriageLevel | null;
  care_tips_en?: string | null;
  care_tips_ur?: string | null;
  red_flags?: string | null;
}

export type KbUpdateBody = Partial<KbCreateBody>;

export interface KbQuery {
  search?: string | null;
  limit: number;
  offset: number;
}

// ---------------------------------------------------------------------------
// Admin: users (super-admin)
// ---------------------------------------------------------------------------
export interface CreateAdminBody {
  username: string;
  email: string;
  password: string;
}

/** Filter for the admin user-listing endpoint. `null` / `undefined` = all. */
export interface AdminUsersQuery {
  limit: number;
  offset: number;
  /** "admins" | "users" | null  — frontend sends one of these labels. */
  role?: 'admins' | 'users' | null;
  search?: string | null;
}

export interface AdminUsersListResponse {
  items: User[];
  total: number;
  has_more: boolean;
  limit: number;
  offset: number;
}

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------
export interface MessageResponse {
  message: string;
}

export interface PageQuery {
  limit: number;
  offset: number;
}
