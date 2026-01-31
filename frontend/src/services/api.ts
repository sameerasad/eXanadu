import axios from 'axios';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  TaskList,
  Task,
  User,
  CreateTaskListRequest,
  UpdateTaskListRequest,
  ShareTaskListRequest,
  CreateTaskRequest,
  UpdateTaskRequest,
} from '../types';

const API_BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

export const usersAPI = {
  getAll: async (): Promise<User[]> => {
    const response = await api.get('/users');
    return response.data;
  },
};

export const taskListsAPI = {
  getAll: async (): Promise<TaskList[]> => {
    const response = await api.get('/task-lists');
    return response.data;
  },

  getById: async (id: string): Promise<TaskList> => {
    const response = await api.get(`/task-lists/${id}`);
    return response.data;
  },

  create: async (data: CreateTaskListRequest): Promise<TaskList> => {
    const response = await api.post('/task-lists', data);
    return response.data;
  },

  update: async (id: string, data: UpdateTaskListRequest): Promise<TaskList> => {
    const response = await api.patch(`/task-lists/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/task-lists/${id}`);
  },

  share: async (id: string, data: ShareTaskListRequest): Promise<any> => {
    const response = await api.post(`/task-lists/${id}/share`, data);
    return response.data;
  },

  removeShare: async (id: string, userId: string): Promise<void> => {
    await api.delete(`/task-lists/${id}/share/${userId}`);
  },
};

export const tasksAPI = {
  getAll: async (taskListId: string): Promise<Task[]> => {
    const response = await api.get(`/tasks?taskListId=${taskListId}`);
    return response.data;
  },

  getById: async (id: string): Promise<Task> => {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  },

  create: async (data: CreateTaskRequest): Promise<Task> => {
    const response = await api.post('/tasks', data);
    return response.data;
  },

  update: async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    const response = await api.patch(`/tasks/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

export default api;