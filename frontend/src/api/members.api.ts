import { api } from './client';
import { ApiResponse, PaginatedResponse, Member, MemberFormData } from '../types';

export const membersApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<PaginatedResponse<Member>>('/members', { params }),
  get: (id: string) =>
    api.get<ApiResponse<Member>>(`/members/${id}`),
  create: (data: MemberFormData) =>
    api.post<ApiResponse<Member>>('/members', data),
  update: (id: string, data: Partial<MemberFormData>) =>
    api.put<ApiResponse<Member>>(`/members/${id}`, data),
  toggleStatus: (id: string) =>
    api.patch<ApiResponse<{ isActive: boolean }>>(`/members/${id}/toggle-status`),
  export: () =>
    api.get('/members/export', { responseType: 'blob' }),
};
