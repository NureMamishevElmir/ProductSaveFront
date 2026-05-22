import { api } from './client';
import type { Guid, Storage, StoragePayload } from '@/types';

export const storagesApi = {
  list: () => api.get<Storage[]>('/Storages').then((r) => r.data),
  get: (id: Guid) => api.get<Storage>(`/Storages/${id}`).then((r) => r.data),
  create: (data: StoragePayload) =>
    api.post<Guid>('/Storages', data).then((r) => r.data),
  update: (id: Guid, data: StoragePayload) =>
    api.put<void>(`/Storages/${id}`, data).then((r) => r.data),
  remove: (id: Guid) => api.delete<void>(`/Storages/${id}`).then((r) => r.data),
};
