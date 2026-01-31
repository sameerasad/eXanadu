export interface User {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskList {
  id: string;
  title: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  isOwner: boolean;
  permission: 'VIEW' | 'EDIT';
  tasks?: Task[];
  shares?: TaskListShare[];
  owner?: User;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  taskListId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskListShare {
  id: string;
  taskListId: string;
  userId: string;
  permission: 'VIEW' | 'EDIT';
  createdAt: string;
  user: User;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface CreateTaskListRequest {
  title: string;
}

export interface UpdateTaskListRequest {
  title: string;
}

export interface ShareTaskListRequest {
  email: string;
  permission: 'VIEW' | 'EDIT';
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  taskListId: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
}