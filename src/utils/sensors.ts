import { sensorTypeLabel, type Sensor, type Storage } from '@/types';

export function sensorName(
  sensor: Sensor | undefined | null,
  storages?: Storage[] | Map<string, Storage>,
): string {
  if (!sensor) return '—';
  const map =
    storages instanceof Map
      ? storages
      : storages
      ? new Map(storages.map((s) => [s.id, s]))
      : undefined;
  const storage = map?.get(sensor.storageId);
  const typeLabel = sensorTypeLabel[sensor.type];
  return storage ? `${typeLabel} · ${storage.name}` : typeLabel;
}
