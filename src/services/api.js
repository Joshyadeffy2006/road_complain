import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authService = {
    login: (email, password) => api.post('/login', { email, password }),
    register: (email, password, role) => api.post('/register', { email, password, role }),
};

export const complaintService = {
    submit: (formData) => api.post('/complaints', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getAll: () => api.get('/complaints'),
    update: (id, updates) => api.patch(`/complaints/${id}`, updates),
};

export default api;
