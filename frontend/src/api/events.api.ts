import { api } from './client';
import { ApiResponse, PaginatedResponse, Event } from '../types';

export const eventsApi = {
  list: (params?: Record<string, string | number | boolean>) =>
    api.get<PaginatedResponse<Event>>('/events', { params }),
  create: (data: Partial<Event>) =>
    api.post<ApiResponse<Event>>('/events', data),
  update: (id: string, data: Partial<Event>) =>
    api.put<ApiResponse<Event>>(`/events/${id}`, data),
  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/events/${id}`),
};
