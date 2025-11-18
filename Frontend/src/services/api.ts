import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  login: async (username: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    
    return axios.post(`${API_URL}/api/auth/login`, formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  },
  
  register: (userData: any) => api.post('/api/auth/register', userData),
  getCurrentUser: () => api.get('/api/auth/me'),
};

// Audit/ML APIs  
export const auditAPI = {
  uploadLogs: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload-logs', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  getAudits: () => api.get('/api/audits'),
  getAuditDetails: (auditId: number) => api.get(`/api/audits/${auditId}`),
};

// User APIs
export const userAPI = {
  getAllUsers: () => api.get('/api/users'),
  deleteUser: (userId: number) => api.delete(`/api/users/${userId}`),
};

// Report APIs
export const reportAPI = {
  getReports: () => api.get('/api/reports'),
  generateReport: (auditId: number, reportType: string = 'JSON') => 
    api.post(`/api/audits/${auditId}/generate-report`, null, {
      params: { report_type: reportType }
    }),
};

export default api;