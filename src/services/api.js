import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor para agregar token a todas las requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  verifyToken: (token) => api.get('/auth/verify', {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

export const tasksAPI = {
  // Rutas para administradores
  getAll: () => api.get('/tasks/all'), // Todas las tareas del sistema
  delete: (id) => api.delete(`/tasks/${id}`),
  
  // Rutas para usuarios comunes
  getAssigned: () => api.get('/tasks/assigned'), // Tareas asignadas al usuario
  getCreated: () => api.get('/tasks/created'),   // Tareas creadas por el usuario
  getFinished: () => api.get('/tasks/finished'),   // Tareas finalizadas por el usuario
  
  // Rutas comunes
  getById: (id) => api.get(`/tasks/${id}`),
  create: (task) => api.post('/tasks', task),
  update: (id, task) => api.put(`/tasks/${id}`, task),
};

const normalizeUser = (user) => ({
  UsuarioID: user.UsuarioID,
  nombre: user.nombre,
  email: user.email,
  activo: user.activo,
  fechaCreacion: user.fechaCreacion,
  NombreRol: user.NombreRol,
  NombreArea: user.NombreArea
});
const normalizeUserArea = (area) => ({
  AreaID: area.AreaID,
  NombreArea: area.NombreArea,
  Descripcion: area.Descripcion
});
const normalizeUserRoles = (roles) => ({
  RolID: roles.RolID,
  NombreRol: roles.NombreRol,
  Descripcion: roles.Descripcion
});
//export const usersAPI = {
  //getAll: () => api.get('/users'),
export const usersAPI = {
  getAll: async () => {
    const response = await api.get('/users');
    if (response.data && response.data.success && Array.isArray(response.data.data)) {
      // Normalizar los datos
      response.data.data = response.data.data.map(normalizeUser);
    }
    return response;
  },
  getArea: async () => {
    const response = await api.get('/users/area');
    if (response.data && response.data.success && Array.isArray(response.data.data)) {
      // Normalizar los datos
      response.data.data = response.data.data.map(normalizeUserArea);
    }
    return response;
  },

  getRoles: async () => {
    const response = await api.get('/users/roles');
    if (response.data && response.data.success && Array.isArray(response.data.data)) {
      // Normalizar los datos
      response.data.data = response.data.data.map(normalizeUserRoles);
    }
    return response;
  },

  create: (user) => api.post('/users', user),
  update: (id, user) => api.put(`/users/${id}`, user),
  delete: (id) => api.delete(`/users/${id}`),
};

export const statusAPI = {
  getAll: () => api.get('/status'),
  create: (status) => api.post('/status', status),
  update: (id, status) => api.put(`/status/${id}`, status),
  delete: (id) => api.delete(`/status/${id}`),
};

export default api;