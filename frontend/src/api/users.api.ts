import { api } from './client';
import { ApiResponse, PaginatedResponse, User, Role } from '../types';

export const usersApi = {
  list: (params?: Record<string, number>) =>
    api.get<PaginatedResponse<User>>('/users', { params }),
  create: (data: { name: string; email: string; phone?: string; password: string; role: Role }) =>
    api.post<ApiResponse<User>>('/users', data),
  update: (id: string, data: Partial<User>) =>
    api.put<ApiResponse<User>>(`/users/${id}`, data),
  toggleStatus: (id: string) =>
    api.patch<ApiResponse<{ isActive: boolean }>>(`/users/${id}/toggle-status`),
};
