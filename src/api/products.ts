import { api } from './client';
import type { Guid, Product, ProductPayload } from '@/types';

export const productsApi = {
  list: () => api.get<Product[]>('/Products').then((r) => r.data),
  get: (id: Guid) => api.get<Product>(`/Products/${id}`).then((r) => r.data),
  create: (data: ProductPayload) =>
    api.post<Product>('/Products', data).then((r) => r.data),
  update: (id: Guid, data: ProductPayload) =>
    api.put<void>(`/Products/${id}`, data).then((r) => r.data),
  remove: (id: Guid) => api.delete<void>(`/Products/${id}`).then((r) => r.data),
};
