import { api } from './client';
import { ApiResponse, GalleryImage } from '../types';

export const galleryApi = {
  list: (album?: string) =>
    api.get<ApiResponse<{ images: GalleryImage[]; albums: string[] }>>('/gallery', { params: album ? { album } : {} }),
  add: (data: Partial<GalleryImage>) =>
    api.post<ApiResponse<GalleryImage>>('/gallery', data),
  update: (id: string, data: Partial<GalleryImage>) =>
    api.put<ApiResponse<GalleryImage>>(`/gallery/${id}`, data),
  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/gallery/${id}`),
};
