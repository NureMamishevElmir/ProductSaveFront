export type Guid = string;

export enum UserRole {
  Worker = 0,
  Manager = 1,
  Admin = 2,
}

export enum BatchStatus {
  None = 0,
  Arrived = 1,
  Departed = 2,
}

export enum ProductStatus {
  None = 0,
  Fresh = 1,
  Spoiled = 2,
  Deleted = 3,
}

export enum SensorType {
  Temperature = 0,
  Humidity = 1,
  Light = 2,
}

export interface Storage {
  id: Guid;
  name: string;
  address: string;
  workers: number;
  crearedAt?: string;
  users?: User[];
  batches?: Batch[];
  sensors?: Sensor[];
}

export interface User {
  id: Guid;
  name: string;
  surname: string;
  phone: string;
  role: UserRole;
  createdAt?: string;
  storageId?: Guid | null;
  storage?: Storage | null;
}

export interface Product {
  id: Guid;
  name: string;
  temperature: number;
  humidity: number;
  updatedAt?: string | null;
}

export interface Batch {
  id: Guid;
  number?: number | null;
  status: BatchStatus;
  productStatus: ProductStatus;
  arrival?: string | null;
  departure?: string | null;
  expiration?: string | null;
  updatedAt?: string | null;
  productId: Guid;
  storageId: Guid;
  product?: Product | null;
}

export interface Sensor {
  id: Guid;
  type: SensorType;
  storageId: Guid;
  lastUpdate?: string;
}

export interface Measurement {
  id: Guid;
  timestamp: string;
  createdAt?: string;
  temperature?: number | null;
  humidity?: number | null;
  light?: boolean | null;
  sensorId: Guid;
}

export interface AuthResponse {
  accessToken: string;
  expiresAt: string;
  refreshToken?: string | null;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export interface ProductPayload {
  name: string;
  temperature: number;
  humidity: number;
}

export interface BatchCreatePayload {
  productId: Guid;
  storageId: Guid;
  arrival: string;
  number?: number | null;
  status: BatchStatus;
  productStatus: ProductStatus;
}

export interface BatchUpdatePayload {
  productId: Guid;
  storageId: Guid;
  status: BatchStatus;
  productStatus: ProductStatus;
  number?: number | null;
  arrival?: string | null;
  departure?: string | null;
  expiration?: string | null;
}

export interface StoragePayload {
  name: string;
  address: string;
}

export interface SensorPayload {
  type: SensorType;
  storageId: Guid;
}

export interface MeasurementPayload {
  sensorId: Guid;
  temperature?: number | null;
  humidity?: number | null;
  light?: boolean | null;
  timestamp?: string | null;
}

export interface UserCreatePayload {
  name: string;
  surname: string;
  phone: string;
  password: string;
  role: UserRole;
  storageId?: Guid | null;
}

export interface UserUpdatePayload {
  name: string;
  surname: string;
  phone: string;
  role: UserRole;
  storageId: Guid;
}

export interface JwtPayload {
  sub?: string;
  nameid?: string;
  role?: string | string[];
  exp?: number;
  iat?: number;
  storageId?: string;
  [key: string]: unknown;
}

export const userRoleLabel: Record<UserRole, string> = {
  [UserRole.Worker]: 'Працівник',
  [UserRole.Manager]: 'Менеджер',
  [UserRole.Admin]: 'Адмін',
};

export const batchStatusLabel: Record<BatchStatus, string> = {
  [BatchStatus.None]: '—',
  [BatchStatus.Arrived]: 'Прийнято',
  [BatchStatus.Departed]: 'Відвантажено',
};

export const productStatusLabel: Record<ProductStatus, string> = {
  [ProductStatus.None]: '—',
  [ProductStatus.Fresh]: 'Свіже',
  [ProductStatus.Spoiled]: 'Зіпсоване',
  [ProductStatus.Deleted]: 'Видалене',
};

export const sensorTypeLabel: Record<SensorType, string> = {
  [SensorType.Temperature]: 'Температура',
  [SensorType.Humidity]: 'Вологість',
  [SensorType.Light]: 'Освітлення',
};
