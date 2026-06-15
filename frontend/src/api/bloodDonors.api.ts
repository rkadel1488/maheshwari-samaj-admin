import { api } from './client';
import { ApiResponse, PaginatedResponse, BloodDonor, BloodGroup } from '../types';

export interface DonorStats {
  bloodGroup: BloodGroup;
  total: number;
  available: number;
}

export const bloodDonorsApi = {
  list: (params?: Record<string, string | number | boolean>) =>
    api.get<PaginatedResponse<BloodDonor>>('/blood-donors', { params }),
  stats: () =>
    api.get<ApiResponse<DonorStats[]>>('/blood-donors/stats'),
  upsert: (data: { memberId: string; bloodGroup: BloodGroup; isAvailable: boolean; notes?: string }) =>
    api.post<ApiResponse<BloodDonor>>('/blood-donors', data),
  toggleAvailability: (id: string) =>
    api.patch<ApiResponse<{ isAvailable: boolean }>>(`/blood-donors/${id}/toggle-availability`),
};
