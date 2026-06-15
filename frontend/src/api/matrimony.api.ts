import { api } from './client';
import { ApiResponse, PaginatedResponse, MatrimonyProfile, MatrimonyStatus } from '../types';

export const matrimonyApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<PaginatedResponse<MatrimonyProfile>>('/matrimony', { params }),
  get: (id: string) =>
    api.get<ApiResponse<MatrimonyProfile>>(`/matrimony/${id}`),
  create: (data: Partial<MatrimonyProfile>) =>
    api.post<ApiResponse<MatrimonyProfile>>('/matrimony', data),
  updateStatus: (id: string, status: MatrimonyStatus) =>
    api.patch<ApiResponse<MatrimonyProfile>>(`/matrimony/${id}/status`, { status }),
  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/matrimony/${id}`),
};
