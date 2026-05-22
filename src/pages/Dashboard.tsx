import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { Icon } from '@/components/Icon';
import { Badge } from '@/components/Badge';
import { productsApi } from '@/api/products';
import { batchesApi } from '@/api/batches';
import { storagesApi } from '@/api/storages';
import { sensorsApi } from '@/api/sensors';
import { measurementsApi } from '@/api/measurements';
import {
  BatchStatus,
  ProductStatus,
  SensorType,
  batchStatusLabel,
  productStatusLabel,
  type Batch,
  type Measurement,
  type Product,
  type Sensor,
  type Storage,
} from '@/types';
import { formatDate } from '@/utils/format';
import { sensorName } from '@/utils/sensors';
import { extractApiError } from '@/api/client';
import { TableSkeleton } from '@/components/EmptyState';
import toast from 'react-hot-toast';

export function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [p, b, s, se, m] = await Promise.all([
        productsApi.list().catch(() => []),
        batchesApi.list().catch(() => []),
        storagesApi.list().catch(() => []),
        sensorsApi.list().catch(() => []),
        measurementsApi.list().catch(() => []),
      ]);
      setProducts(p);
      setBatches(b);
      setStorages(s);
      setSensors(se);
      setMeasurements(m);
    } catch (err) {
      toast.error(extractApiError(err, 'Не вдалося завантажити дані'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sensorMap = useMemo(() => new Map(sensors.map((s) => [s.id, s])), [sensors]);
  const storageMap = useMemo(
    () => new Map(storages.map((s) => [s.id, s])),
    [storages],
  );
  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const arrived = batches.filter((b) => b.status === BatchStatus.Arrived).length;
  const spoiled = batches.filter((b) => b.productStatus === ProductStatus.Spoiled).length;

  const recentMeasurements = [...measurements]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  const recentBatches = [...batches]
    .sort(
      (a, b) =>
        new Date(b.updatedAt ?? b.arrival ?? 0).getTime() -
        new Date(a.updatedAt ?? a.arrival ?? 0).getTime(),
    )
    .slice(0, 6);

  const sensorTone = (t: SensorType) =>
    t === SensorType.Temperature ? 'rose' : t === SensorType.Humidity ? 'sky' : 'amber';

  return (
    <div>
      <PageHeader
        title="Огляд складу"
        subtitle="Стан партій, продукції та сенсорів."
        actions={
          <button type="button" className="btn-secondary" onClick={load}>
            <Icon.Refresh style={{ width: 16, height: 16 }} /> Оновити
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        <StatCard
          label="Продукти"
          value={products.length}
          icon={Icon.Box}
          tone="blue"
          hint="Унікальні позиції"
        />
        <StatCard
          label="Активні партії"
          value={arrived}
          icon={Icon.Layers}
          tone="violet"
          hint={`Усього ${batches.length}`}
        />
        <StatCard
          label="Склади"
          value={storages.length}
          icon={Icon.Warehouse}
          tone="emerald"
        />
        <StatCard label="Сенсори" value={sensors.length} icon={Icon.Sensor} tone="amber" />
        <StatCard
          label="Зіпсовано"
          value={spoiled}
          icon={Icon.Drop}
          tone="rose"
          hint="Партій"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section>
          <div className="flex items-end justify-between mb-2.5">
            <h2 className="text-base font-semibold text-slate-900">Останні виміри</h2>
            <Link
              to="/measurements"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Усі →
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Час</th>
                    <th>Сенсор</th>
                    <th>T °C</th>
                    <th>H %</th>
                    <th>Світло</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMeasurements.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-slate-400 py-6">
                        Поки що немає вимірів
                      </td>
                    </tr>
                  )}
                  {recentMeasurements.map((m) => {
                    const sensor = sensorMap.get(m.sensorId);
                    return (
                      <tr key={m.id}>
                        <td className="text-slate-500 whitespace-nowrap">
                          {formatDate(m.timestamp, true)}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Badge tone={sensor ? sensorTone(sensor.type) : 'slate'}>
                              {sensor ? sensorTypeLabelShort(sensor.type) : '—'}
                            </Badge>
                            <span className="text-slate-700">
                              {sensorName(sensor, storageMap)}
                            </span>
                          </div>
                        </td>
                        <td className="tabular-nums">{m.temperature ?? '—'}</td>
                        <td className="tabular-nums">{m.humidity ?? '—'}</td>
                        <td>
                          {m.light == null ? (
                            '—'
                          ) : m.light ? (
                            <Badge tone="amber">Увімк.</Badge>
                          ) : (
                            <Badge tone="slate">Вимк.</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-end justify-between mb-2.5">
            <h2 className="text-base font-semibold text-slate-900">Останні партії</h2>
            <Link to="/batches" className="text-sm text-blue-600 hover:text-blue-700">
              Усі →
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>№</th>
                    <th>Продукт</th>
                    <th>Статус</th>
                    <th>Якість</th>
                    <th>Прибуття</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBatches.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-slate-400 py-6">
                        Партій ще немає
                      </td>
                    </tr>
                  )}
                  {recentBatches.map((b) => {
                    const product = productMap.get(b.productId);
                    return (
                      <tr key={b.id}>
                        <td className="font-medium">#{b.number ?? '—'}</td>
                        <td className="text-slate-700">
                          {product?.name ?? '—'}
                        </td>
                        <td>
                          <Badge
                            tone={
                              b.status === BatchStatus.Arrived
                                ? 'emerald'
                                : b.status === BatchStatus.Departed
                                ? 'slate'
                                : 'amber'
                            }
                          >
                            {batchStatusLabel[b.status]}
                          </Badge>
                        </td>
                        <td>
                          <Badge
                            tone={
                              b.productStatus === ProductStatus.Fresh
                                ? 'emerald'
                                : b.productStatus === ProductStatus.Spoiled
                                ? 'rose'
                                : 'slate'
                            }
                          >
                            {productStatusLabel[b.productStatus]}
                          </Badge>
                        </td>
                        <td className="text-slate-500 whitespace-nowrap">
                          {formatDate(b.arrival)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function sensorTypeLabelShort(t: SensorType): string {
  switch (t) {
    case SensorType.Temperature:
      return 'T';
    case SensorType.Humidity:
      return 'H';
    case SensorType.Light:
      return 'L';
  }
}
