import { api } from './client';
import { ApiResponse, PaginatedResponse, Job, JobStatus } from '../types';

export const jobsApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<PaginatedResponse<Job>>('/jobs', { params }),
  get: (id: string) =>
    api.get<ApiResponse<Job>>(`/jobs/${id}`),
  create: (data: Omit<Job, 'id' | 'createdAt' | 'status' | '_count'>) =>
    api.post<ApiResponse<Job>>('/jobs', data),
  update: (id: string, data: Partial<Job>) =>
    api.put<ApiResponse<Job>>(`/jobs/${id}`, data),
  updateStatus: (id: string, status: JobStatus) =>
    api.patch<ApiResponse<Job>>(`/jobs/${id}/status`, { status }),
  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/jobs/${id}`),
};
