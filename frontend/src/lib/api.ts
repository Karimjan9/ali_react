/**
 * API client for Swapskil backend
 */
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance
export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          localStorage.setItem('accessToken', access);

          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register/', data),
  login: (data: any) => api.post('/auth/login/', data),
  logout: (refreshToken: string) => api.post('/auth/logout/', { refresh: refreshToken }),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data: any) => api.patch('/auth/profile/', data),
  changePassword: (data: any) => api.post('/auth/change-password/', data),
};

// Users API
export const usersAPI = {
  getUser: (id: number) => api.get(`/auth/users/${id}/`),
  searchUsers: (query: string) => api.get(`/auth/search/?q=${query}`),
  getAvailability: () => api.get('/auth/availability/'),
  createAvailability: (data: any) => api.post('/auth/availability/', data),
  updateAvailability: (id: number, data: any) => api.patch(`/auth/availability/${id}/`, data),
  deleteAvailability: (id: number) => api.delete(`/auth/availability/${id}/`),
};

// Skills API
export const skillsAPI = {
  getCategories: () => api.get('/skills/categories/'),
  getMySkills: () => api.get('/skills/my-skills/'),
  getSkill: (id: number) => api.get(`/skills/my-skills/${id}/`),
  createSkill: (data: any) => api.post('/skills/my-skills/', data),
  updateSkill: (id: number, data: any) => api.patch(`/skills/my-skills/${id}/`, data),
  deleteSkill: (id: number) => api.delete(`/skills/my-skills/${id}/`),
  searchSkills: (params: any) => api.get('/skills/search/', { params }),
  getTeachableSkills: () => api.get('/skills/teachable/'),
  getLearningSkills: () => api.get('/skills/learning/'),
  getSkillEndorsements: (skillId: number) => api.get(`/skills/${skillId}/endorsements/`),
  endorseSkill: (skillId: number, data: any) => api.post(`/skills/${skillId}/endorsements/`, data),
  getPortfolio: (skillId: number) => api.get(`/skills/${skillId}/portfolio/`),
  addPortfolioItem: (skillId: number, data: any) => api.post(`/skills/${skillId}/portfolio/`, data),
  evaluateSkill: (skillId: number) => api.post(`/skills/${skillId}/evaluate/`),
};

// Swaps API
export const swapsAPI = {
  getSwaps: (params?: any) => api.get('/swaps/', { params }),
  getSwap: (id: number) => api.get(`/swaps/${id}/`),
  createSwap: (data: any) => api.post('/swaps/', data),
  acceptSwap: (id: number) => api.post(`/swaps/${id}/accept/`),
  declineSwap: (id: number) => api.post(`/swaps/${id}/decline/`),
  scheduleSwap: (id: number, data: any) => api.post(`/swaps/${id}/schedule/`, data),
  startSwap: (id: number) => api.post(`/swaps/${id}/start/`),
  confirmCompletion: (id: number) => api.post(`/swaps/${id}/confirm/`),
  cancelSwap: (id: number) => api.post(`/swaps/${id}/cancel/`),
  getUpcomingSwaps: () => api.get('/swaps/upcoming/'),
  getSwapHistory: () => api.get('/swaps/history/'),
  getReviews: (params?: any) => api.get('/swaps/reviews/', { params }),
  createReview: (data: any) => api.post('/swaps/reviews/', data),
  getUserReviews: (userId: number) => api.get(`/swaps/reviews/user/${userId}/`),
};

// Chat API
export const chatAPI = {
  getChatRooms: () => api.get('/chat/rooms/'),
  getChatRoom: (id: number) => api.get(`/chat/rooms/${id}/`),
  getOrCreateChatRoom: (swapId: number) => api.get(`/chat/rooms/swap/${swapId}/`),
  getMessages: (roomId: number) => api.get(`/chat/rooms/${roomId}/messages/`),
  sendMessage: (roomId: number, data: any) => api.post(`/chat/rooms/${roomId}/messages/`, data),
  markAsRead: (roomId: number) => api.post(`/chat/rooms/${roomId}/mark-read/`),
};

// AI Engine API
export const aiAPI = {
  getMatches: (limit?: number) => api.get('/ai/matches/', { params: { limit } }),
  getRecommendations: () => api.get('/ai/recommendations/'),
  evaluateSkill: (skillId: number) => api.post(`/ai/evaluate/${skillId}/`),
};

export default api;


