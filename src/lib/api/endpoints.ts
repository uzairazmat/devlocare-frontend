/**
 * Typed wrappers for every backend route.
 *
 * One module that knows the entire API surface. UI hooks compose these
 * functions inside TanStack Query — they never call axios directly.
 */
import { apiGet, apiPost, apiPut, apiDelete, http } from './axios';
import type {
  AdminConsultationDetail,
  AdminConsultationListResponse,
  AdminUsersListResponse,
  AdminUsersQuery,
  ConsultationsQuery,
  CreateAdminBody,
  DashboardCounters,
  DashboardResponse,
  DiseaseKBItem,
  DiseaseKBListResponse,
  FeedbackAdminListResponse,
  FeedbackAdminSummary,
  FeedbackBody,
  FeedbackSubmitResponse,
  HistoryExportBody,
  HistoryListQuery,
  HistoryResponse,
  KbCreateBody,
  KbQuery,
  KbUpdateBody,
  LanguageUsageStat,
  LoginBody,
  MessageResponse,
  PageQuery,
  PredictBody,
  PredictionResponse,
  RegisterBody,
  TokenResponse,
  TopDiseaseStat,
  TriageDistributionStat,
  UpdateMeBody,
  User,
} from '@/types/api';

export const api = {
  health: () => apiGet<{ status: string; db: string }>('/health'),

  auth: {
    register: (body: RegisterBody) => apiPost<TokenResponse>('/auth/register', body),
    login: (body: LoginBody) => apiPost<TokenResponse>('/auth/login', body),
    me: () => apiGet<User>('/auth/me'),
    updateMe: (body: UpdateMeBody) => apiPut<User>('/auth/me', body),
  },

  predict: {
    text: (body: PredictBody) => apiPost<PredictionResponse>('/predict/text', body),
  },

  history: {
    list: (params: HistoryListQuery) => apiGet<HistoryResponse>('/history', { params }),
    detail: (logId: number) => apiGet<PredictionResponse>(`/history/${logId}`),
    delete: (logId: number) => apiDelete<MessageResponse>(`/history/${logId}`),
    /**
     * PDF export. Returns a Blob the browser can save.
     * We bypass the typed `apiPost` because we need `responseType: 'blob'`.
     */
    export: async (body: HistoryExportBody) => {
      const resp = await http.post<Blob>('/history/export', body, {
        responseType: 'blob',
      });
      return resp;
    },
  },

  feedback: {
    submit: (body: FeedbackBody) => apiPost<FeedbackSubmitResponse>('/feedback', body),
  },

  admin: {
    dashboard: (topDiseasesLimit = 10) =>
      apiGet<DashboardResponse>('/admin/dashboard', {
        params: { top_diseases_limit: topDiseasesLimit },
      }),
    counters: () => apiGet<DashboardCounters>('/admin/dashboard/counters'),
    topDiseases: (limit = 10) =>
      apiGet<TopDiseaseStat[]>('/admin/dashboard/top-diseases', { params: { limit } }),
    triage: () => apiGet<TriageDistributionStat[]>('/admin/dashboard/triage-distribution'),
    languages: () => apiGet<LanguageUsageStat[]>('/admin/dashboard/language-usage'),

    consultations: (params: ConsultationsQuery) =>
      apiGet<AdminConsultationListResponse>('/admin/consultations', { params }),
    consultation: (id: number) => apiGet<AdminConsultationDetail>(`/admin/consultations/${id}`),

    feedbackSummary: () => apiGet<FeedbackAdminSummary>('/admin/feedback/summary'),
    feedbackList: (params: PageQuery) =>
      apiGet<FeedbackAdminListResponse>('/admin/feedback', { params }),

    kbList: (params: KbQuery) => apiGet<DiseaseKBListResponse>('/admin/diseases', { params }),
    kbGet: (id: number) => apiGet<DiseaseKBItem>(`/admin/diseases/${id}`),
    kbCreate: (body: KbCreateBody) => apiPost<DiseaseKBItem>('/admin/diseases', body),
    kbUpdate: (id: number, body: KbUpdateBody) =>
      apiPut<DiseaseKBItem>(`/admin/diseases/${id}`, body),
    kbDelete: (id: number) => apiDelete<MessageResponse>(`/admin/diseases/${id}`),

    users: {
      list: (params: AdminUsersQuery) =>
        apiGet<AdminUsersListResponse>('/admin/users', { params }),
      createAdmin: (body: CreateAdminBody) =>
        apiPost<User>('/admin/users/create-admin', body),
      promote: (userId: number) => apiPost<User>(`/admin/users/${userId}/promote`),
      demote: (userId: number) => apiPost<User>(`/admin/users/${userId}/demote`),
    },
  },
};
