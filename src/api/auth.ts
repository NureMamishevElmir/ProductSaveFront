import { api } from './client';
import type { AuthResponse, ChangePasswordPayload, LoginPayload } from '@/types';

export const authApi = {
  login: (data: LoginPayload) =>
    api.post<AuthResponse>('/auth/Login', data).then((r) => r.data),

  changePassword: (data: ChangePasswordPayload) =>
    api.post<string>('/auth/ChangePassword', data).then((r) => r.data),
};
