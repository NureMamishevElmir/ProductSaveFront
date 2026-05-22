import { api } from './client';
import type { Guid, User, UserCreatePayload, UserUpdatePayload } from '@/types';

export const usersApi = {
  list: () => api.get<User[]>('/Users').then((r) => r.data),
  get: (id: Guid) => api.get<User>(`/Users/${id}`).then((r) => r.data),
  create: (data: UserCreatePayload) =>
    api.post<User>('/Users', data).then((r) => r.data),
  update: (id: Guid, data: UserUpdatePayload) =>
    api.put<void>(`/Users/${id}`, data).then((r) => r.data),
  remove: (id: Guid) => api.delete<void>(`/Users/${id}`).then((r) => r.data),
};
