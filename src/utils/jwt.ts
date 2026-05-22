import type { JwtPayload, UserRole } from '@/types';
import { UserRole as Role } from '@/types';

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodeURIComponent(escape(json))) as JwtPayload;
  } catch {
    return null;
  }
}

export function isExpired(payload: JwtPayload | null): boolean {
  if (!payload?.exp) return true;
  return payload.exp * 1000 < Date.now();
}

export function getRoleFromPayload(payload: JwtPayload | null): UserRole | null {
  if (!payload) return null;
  const raw =
    payload.role ??
    (payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] as
      | string
      | string[]
      | undefined);
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  switch (value) {
    case 'Admin':
    case '2':
      return Role.Admin;
    case 'Manager':
    case '1':
      return Role.Manager;
    case 'Worker':
    case '0':
      return Role.Worker;
    default:
      return null;
  }
}

export function getUserIdFromPayload(payload: JwtPayload | null): string | null {
  if (!payload) return null;
  return (
    (payload.sub as string | undefined) ||
    (payload.nameid as string | undefined) ||
    (payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] as
      | string
      | undefined) ||
    null
  );
}

export function getStorageIdFromPayload(payload: JwtPayload | null): string | null {
  if (!payload) return null;
  return (payload.storageId as string | undefined) || null;
}
