import { api } from './client';
import type { Guid, Sensor, SensorPayload } from '@/types';

export const sensorsApi = {
  list: () => api.get<Sensor[]>('/Sensors').then((r) => r.data),
  get: (id: Guid) => api.get<Sensor>(`/Sensors/${id}`).then((r) => r.data),
  create: (data: SensorPayload) =>
    api.post<Sensor>('/Sensors', data).then((r) => r.data),
  update: (id: Guid, data: SensorPayload) =>
    api.put<void>(`/Sensors/${id}`, data).then((r) => r.data),
  remove: (id: Guid) => api.delete<void>(`/Sensors/${id}`).then((r) => r.data),
};
