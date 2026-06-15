import { api } from './client';
import { ApiResponse, PaginatedResponse, CommunityPost } from '../types';

export const contentApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<PaginatedResponse<CommunityPost>>('/content', { params }),
  get: (id: string) =>
    api.get<ApiResponse<CommunityPost>>(`/content/${id}`),
  create: (data: Partial<CommunityPost>) =>
    api.post<ApiResponse<CommunityPost>>('/content', data),
  update: (id: string, data: Partial<CommunityPost>) =>
    api.put<ApiResponse<CommunityPost>>(`/content/${id}`, data),
  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/content/${id}`),
};
