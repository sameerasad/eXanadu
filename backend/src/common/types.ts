export interface User {
  id: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskList {
  id: string;
  title: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  taskListId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskListShare {
  id: string;
  taskListId: string;
  userId: string;
  permission: string;
  createdAt: Date;
}

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
export type PermissionLevel = 'VIEW' | 'EDIT';