import { api } from './client';
import { ApiResponse, PaginatedResponse, DashboardStats, AuditLog } from '../types';

export const dashboardApi = {
  stats: () =>
    api.get<ApiResponse<DashboardStats>>('/dashboard/stats'),
  auditLogs: (params?: Record<string, number>) =>
    api.get<PaginatedResponse<AuditLog>>('/dashboard/audit-logs', { params }),
};
