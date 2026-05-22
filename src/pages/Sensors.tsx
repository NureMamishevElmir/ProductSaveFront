import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Field, Select } from '@/components/Field';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, TableSkeleton } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';
import { sensorsApi } from '@/api/sensors';
import { storagesApi } from '@/api/storages';
import { extractApiError } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import {
  SensorType,
  UserRole,
  sensorTypeLabel,
  type Sensor,
  type SensorPayload,
  type Storage,
} from '@/types';
import { formatDate } from '@/utils/format';
import { sensorName } from '@/utils/sensors';

const empty: SensorPayload = { type: SensorType.Temperature, storageId: '' };

export function SensorsPage() {
  const { role } = useAuth();
  const isManager = role === UserRole.Manager || role === UserRole.Admin;

  const [items, setItems] = useState<Sensor[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | SensorType>('all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Sensor | null>(null);
  const [form, setForm] = useState<SensorPayload>(empty);
  const [saving, setSaving] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [se, st] = await Promise.all([
        sensorsApi.list(),
        storagesApi.list().catch(() => [] as Storage[]),
      ]);
      setItems(se);
      setStorages(st);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const storageMap = useMemo(
    () => new Map(storages.map((s) => [s.id, s])),
    [storages],
  );

  const filtered = useMemo(
    () => (filterType === 'all' ? items : items.filter((s) => s.type === filterType)),
    [items, filterType],
  );

  const startCreate = () => {
    setEditing(null);
    setForm({ type: SensorType.Temperature, storageId: storages[0]?.id ?? '' });
    setOpen(true);
  };
  const startEdit = (s: Sensor) => {
    setEditing(s);
    setForm({ type: s.type, storageId: s.storageId });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.storageId) {
      toast.error('Оберіть склад');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await sensorsApi.update(editing.id, form);
        toast.success('Сенсор оновлено');
      } else {
        await sensorsApi.create(form);
        toast.success('Сенсор створено');
      }
      setOpen(false);
      await load();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmRemove = async () => {
    if (!removeId) return;
    setRemoving(true);
    try {
      await sensorsApi.remove(removeId);
      toast.success('Видалено');
      setRemoveId(null);
      await load();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setRemoving(false);
    }
  };

  const tone = (t: SensorType) =>
    t === SensorType.Temperature ? 'rose' : t === SensorType.Humidity ? 'sky' : 'amber';

  return (
    <div>
      <PageHeader
        title="Сенсори"
        subtitle="Перелік підключених сенсорів і їхній стан."
        actions={
          <>
            <select
              className="input w-44"
              value={filterType}
              onChange={(e) =>
                setFilterType(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as SensorType),
                )
              }
            >
              <option value="all">Усі типи</option>
              <option value={SensorType.Temperature}>
                {sensorTypeLabel[SensorType.Temperature]}
              </option>
              <option value={SensorType.Humidity}>
                {sensorTypeLabel[SensorType.Humidity]}
              </option>
              <option value={SensorType.Light}>
                {sensorTypeLabel[SensorType.Light]}
              </option>
            </select>
            {isManager && (
              <button type="button" className="btn-primary" onClick={startCreate}>
                <Icon.Plus style={{ width: 16, height: 16 }} /> Новий
              </button>
            )}
          </>
        }
      />

      {loading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Сенсорів немає"
          description="Підключіть перший сенсор до складу."
          action={
            isManager && (
              <button type="button" className="btn-primary" onClick={startCreate}>
                <Icon.Plus style={{ width: 16, height: 16 }} /> Додати сенсор
              </button>
            )
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Назва</th>
                <th>Тип</th>
                <th>Склад</th>
                <th>Останнє оновлення</th>
                {isManager && <th className="text-right pr-4">Дії</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const storage = storageMap.get(s.storageId);
                return (
                  <tr key={s.id}>
                    <td className="font-medium text-slate-900">
                      {sensorName(s, storageMap)}
                    </td>
                    <td>
                      <Badge tone={tone(s.type)}>{sensorTypeLabel[s.type]}</Badge>
                    </td>
                    <td className="text-slate-700">
                      {storage?.name ?? '—'}
                    </td>
                    <td className="text-slate-500 whitespace-nowrap">
                      {formatDate(s.lastUpdate, true)}
                    </td>
                    {isManager && (
                      <td className="text-right">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            className="btn-ghost px-2 py-1.5"
                            onClick={() => startEdit(s)}
                            aria-label="Редагувати"
                          >
                            <Icon.Edit style={{ width: 16, height: 16 }} />
                          </button>
                          <button
                            type="button"
                            className="btn-ghost px-2 py-1.5 text-red-600 hover:text-red-700"
                            onClick={() => setRemoveId(s.id)}
                            aria-label="Видалити"
                          >
                            <Icon.Trash style={{ width: 16, height: 16 }} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Редагувати сенсор' : 'Новий сенсор'}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
              Скасувати
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={submit as unknown as () => void}
              disabled={saving}
            >
              {saving ? 'Збереження…' : 'Зберегти'}
            </button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-3">
          <Field label="Тип">
            <Select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: Number(e.target.value) as SensorType })
              }
            >
              <option value={SensorType.Temperature}>
                {sensorTypeLabel[SensorType.Temperature]}
              </option>
              <option value={SensorType.Humidity}>
                {sensorTypeLabel[SensorType.Humidity]}
              </option>
              <option value={SensorType.Light}>
                {sensorTypeLabel[SensorType.Light]}
              </option>
            </Select>
          </Field>
          <Field label="Склад" hint="Назва формується з типу та обраного складу.">
            <Select
              required
              value={form.storageId}
              onChange={(e) => setForm({ ...form, storageId: e.target.value })}
            >
              <option value="" disabled>
                Оберіть…
              </option>
              {storages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        message="Видалити цей сенсор?"
        onClose={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        loading={removing}
      />
    </div>
  );
}
