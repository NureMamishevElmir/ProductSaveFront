import { api } from './client';
import type { Guid, Measurement, MeasurementPayload } from '@/types';

export const measurementsApi = {
  list: () => api.get<Measurement[]>('/Measurements').then((r) => r.data),
  get: (id: Guid) => api.get<Measurement>(`/Measurements/${id}`).then((r) => r.data),
  create: (data: MeasurementPayload) =>
    api.post<Measurement>('/Measurements', data).then((r) => r.data),
  update: (id: Guid, data: MeasurementPayload) =>
    api.put<void>(`/Measurements/${id}`, data).then((r) => r.data),
  remove: (id: Guid) => api.delete<void>(`/Measurements/${id}`).then((r) => r.data),
};
