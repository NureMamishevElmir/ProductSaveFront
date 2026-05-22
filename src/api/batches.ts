import { api } from './client';
import type { Batch, BatchCreatePayload, BatchUpdatePayload, Guid } from '@/types';

export const batchesApi = {
  list: () => api.get<Batch[]>('/Batches').then((r) => r.data),
  get: (id: Guid) => api.get<Batch>(`/Batches/${id}`).then((r) => r.data),
  create: (data: BatchCreatePayload) =>
    api.post<Batch>('/Batches', data).then((r) => r.data),
  update: (id: Guid, data: BatchUpdatePayload) =>
    api.put<void>(`/Batches/${id}`, data).then((r) => r.data),
  remove: (id: Guid) => api.delete<void>(`/Batches/${id}`).then((r) => r.data),
};
