import axiosClient, { API_BASE_URL } from './axiosClient';

/**
 * Exact API URL mappings matching Contollers.java & Config.java
 */
export const API_URLS = {
  AUTH: {
    REGISTER: '/api/auth/register',
    CHECK_EMAIL: (email) => `/api/auth/register/${encodeURIComponent(email)}`,
    LOGIN: '/api/auth/login',
    ME: '/api/auth/me',
    PROFILE: '/api/auth/profile',
    UPLOAD_PROFILE_PHOTO: '/api/upload',
    SEND_OTP: (email) => `/api/auth/sendOtp/${encodeURIComponent(email)}`,
    VERIFY_OTP: (email, otp) =>
      `/api/auth/verifyOtp/${encodeURIComponent(email)}/${encodeURIComponent(otp)}`,
    FORGOT_PASSWORD_SEND: (email) =>
      `/api/auth/login/forgotPassword/send/${encodeURIComponent(email)}`,
    FORGOT_PASSWORD_VERIFY: (otp) =>
      `/api/auth/login/forgotPassword/verify/${encodeURIComponent(otp)}`,
    FORGOT_PASSWORD_RESET: (newPassword) =>
      `/api/auth/login/forgotPassword/reset/${encodeURIComponent(newPassword)}`,
    CHANGE_PASSWORD: (password, newpassword) =>
      `/api/auth/change-password/${encodeURIComponent(password)}/${encodeURIComponent(newpassword)}`,
    OAUTH_GOOGLE: `${API_BASE_URL}/oauth2/authorization/google`,
    OAUTH_GITHUB: `${API_BASE_URL}/oauth2/authorization/github`,
  },
  CLUBS: {
    LIST: '/api/clubs',
    CREATE: '/api/clubs',
    DELETE: '/api/clubs',
  },
  EVENTS: {
    LIST_ALL: '/api/events',
    BY_CATEGORY: (category) => `/api/events/${encodeURIComponent(category)}`,
    CREATE: '/api/events',
    UPDATE: (id) => `/api/events/${id}`,
    DELETE: (id) => `/api/events/${id}`,
  },
  COMPANIES: {
    LIST: '/api/companies',
    CREATE: '/api/companies',
    UPDATE: (id) => `/api/companies/${id}`,
    DELETE: (id) => `/api/companies/${id}`,
  },
  SEARCH: {
    EVENTS: (keyword) => `/api/search/events/${encodeURIComponent(keyword)}`,
    COMPANIES: (keyword) => `/api/search/companies/${encodeURIComponent(keyword)}`,
    CLUBS: (keyword) => `/api/search/Clubs/${encodeURIComponent(keyword)}`,
  },
  PORTAL_PDFS: {
    GET: '/api/portal-pdfs',
    UPLOAD_CALENDAR: '/api/portal-pdfs/calendar',
    UPLOAD_BROCHURE: '/api/portal-pdfs/brochure',
    DELETE_CALENDAR: '/api/portal-pdfs/calendar',
    DELETE_BROCHURE: '/api/portal-pdfs/brochure',
  },
  PLACEMENT_STATS: {
    LIST: '/api/placement-stats',
    CREATE: '/api/placement-stats',
    UPDATE: (id) => `/api/placement-stats/${id}`,
    DELETE: (id) => `/api/placement-stats/${id}`,
  },
  CHAT: {
    ASK: (chat) => `/api/ai/${encodeURIComponent(chat)}`,
  },
  ARCHIVES: {
    EVENTS: '/api/archives/events',
    PLACEMENTS: '/api/archives/placements',
  },
  FEEDBACK: {
    SEND: (message) => `/feedback/${encodeURIComponent(message)}`,
  },
  COMMUNITY: {
    LIST: '/api/community',
    CREATE: '/api/community',
    UPDATE: (id) => `/api/community/${id}`,
    DELETE: (id) => `/api/community/${id}`,
  },
  NOTIFICATIONS: {
    STREAM: '/api/notifications/stream',
  },
};

export const authApi = {
  register: (userPayload) => axiosClient.post(API_URLS.AUTH.REGISTER, userPayload),
  checkEmail: (email) => axiosClient.post(API_URLS.AUTH.CHECK_EMAIL(email)),
  login: (credentials) => axiosClient.post(API_URLS.AUTH.LOGIN, credentials),
  getMe: () => axiosClient.get(API_URLS.AUTH.ME),
  updateProfile: (profilePayload) => axiosClient.put(API_URLS.AUTH.PROFILE, profilePayload),
  uploadProfilePhoto: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post(API_URLS.AUTH.UPLOAD_PROFILE_PHOTO, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  sendOtp: (email) => axiosClient.post(API_URLS.AUTH.SEND_OTP(email)),
  verifyOtp: (email, otp) => axiosClient.post(API_URLS.AUTH.VERIFY_OTP(email, otp)),
  forgotPasswordSend: (email) => axiosClient.post(API_URLS.AUTH.FORGOT_PASSWORD_SEND(email)),
  forgotPasswordVerify: (otp) => axiosClient.post(API_URLS.AUTH.FORGOT_PASSWORD_VERIFY(otp)),
  forgotPasswordReset: (newPassword) =>
    axiosClient.post(API_URLS.AUTH.FORGOT_PASSWORD_RESET(newPassword)),
  changePassword: (userPayload, password, newpassword) =>
    axiosClient.post(API_URLS.AUTH.CHANGE_PASSWORD(password, newpassword), userPayload),
};

export const clubsApi = {
  getAll: () => axiosClient.get(API_URLS.CLUBS.LIST),
  create: (clubPayload) => axiosClient.post(API_URLS.CLUBS.CREATE, clubPayload),
  remove: (clubPayload) => axiosClient.delete(API_URLS.CLUBS.DELETE, { data: clubPayload }),
};

export const eventsApi = {
  getAll: () => axiosClient.get(API_URLS.EVENTS.LIST_ALL),
  getByCategory: (category) => axiosClient.get(API_URLS.EVENTS.BY_CATEGORY(category)),
  create: (eventPayload) => axiosClient.post(API_URLS.EVENTS.CREATE, eventPayload),
  update: (id, eventPayload) => axiosClient.put(API_URLS.EVENTS.UPDATE(id), eventPayload),
  remove: (id) => axiosClient.delete(API_URLS.EVENTS.DELETE(id)),
};

export const companiesApi = {
  getAll: () => axiosClient.get(API_URLS.COMPANIES.LIST),
  create: (companyPayload) => axiosClient.post(API_URLS.COMPANIES.CREATE, companyPayload),
  update: (id, companyPayload) => axiosClient.put(API_URLS.COMPANIES.UPDATE(id), companyPayload),
  remove: (id) => axiosClient.delete(API_URLS.COMPANIES.DELETE(id)),
};

export const searchApi = {
  events: (keyword) => axiosClient.get(API_URLS.SEARCH.EVENTS(keyword)),
  companies: (keyword) => axiosClient.get(API_URLS.SEARCH.COMPANIES(keyword)),
  clubs: (keyword) => axiosClient.get(API_URLS.SEARCH.CLUBS(keyword)),
};

export const portalPdfsApi = {
  get: () => axiosClient.get(API_URLS.PORTAL_PDFS.GET),
  uploadCalendar: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post(API_URLS.PORTAL_PDFS.UPLOAD_CALENDAR, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadBrochure: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post(API_URLS.PORTAL_PDFS.UPLOAD_BROCHURE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteCalendar: () => axiosClient.delete(API_URLS.PORTAL_PDFS.DELETE_CALENDAR),
  deleteBrochure: () => axiosClient.delete(API_URLS.PORTAL_PDFS.DELETE_BROCHURE),
};

export const placementStatsApi = {
  getAll: () => axiosClient.get(API_URLS.PLACEMENT_STATS.LIST),
  create: (statPayload) => axiosClient.post(API_URLS.PLACEMENT_STATS.CREATE, statPayload),
  update: (id, statPayload) => axiosClient.put(API_URLS.PLACEMENT_STATS.UPDATE(id), statPayload),
  remove: (id) => axiosClient.delete(API_URLS.PLACEMENT_STATS.DELETE(id)),
};

export const chatApi = {
  ask: (message) => axiosClient.get(API_URLS.CHAT.ASK(message)),
};

export const archivesApi = {
  getEvents: () => axiosClient.get(API_URLS.ARCHIVES.EVENTS),
  getPlacements: () => axiosClient.get(API_URLS.ARCHIVES.PLACEMENTS),
};

export const feedbackApi = {
  send: (message, userPayload = {}) =>
    axiosClient.post(API_URLS.FEEDBACK.SEND(message), userPayload),
};

export const communityApi = {
  getAll: () => axiosClient.get(API_URLS.COMMUNITY.LIST),
  create: (communityPayload) => axiosClient.post(API_URLS.COMMUNITY.CREATE, communityPayload),
  update: (id, communityPayload) =>
    axiosClient.put(API_URLS.COMMUNITY.UPDATE(id), communityPayload),
  remove: (id) => axiosClient.delete(API_URLS.COMMUNITY.DELETE(id)),
};

