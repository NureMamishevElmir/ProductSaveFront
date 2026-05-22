import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Field, Select, TextInput } from '@/components/Field';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, TableSkeleton } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';
import { measurementsApi } from '@/api/measurements';
import { sensorsApi } from '@/api/sensors';
import { storagesApi } from '@/api/storages';
import { extractApiError } from '@/api/client';
import {
  SensorType,
  sensorTypeLabel,
  type Measurement,
  type Sensor,
  type Storage,
} from '@/types';
import { formatDate, toIsoOrNull, toLocalInput } from '@/utils/format';
import { sensorName } from '@/utils/sensors';

interface FormState {
  sensorId: string;
  temperature: string;
  humidity: string;
  light: 'unset' | 'on' | 'off';
  timestamp: string;
}

const emptyForm = (): FormState => ({
  sensorId: '',
  temperature: '',
  humidity: '',
  light: 'unset',
  timestamp: toLocalInput(new Date().toISOString()),
});

export function MeasurementsPage() {
  const [items, setItems] = useState<Measurement[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSensor, setFilterSensor] = useState<string>('all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Measurement | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [m, s, st] = await Promise.all([
        measurementsApi.list(),
        sensorsApi.list().catch(() => [] as Sensor[]),
        storagesApi.list().catch(() => [] as Storage[]),
      ]);
      setItems(
        [...m].sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        ),
      );
      setSensors(s);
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

  const sensorMap = useMemo(() => new Map(sensors.map((s) => [s.id, s])), [sensors]);
  const storageMap = useMemo(
    () => new Map(storages.map((s) => [s.id, s])),
    [storages],
  );

  const filtered = useMemo(
    () =>
      filterSensor === 'all' ? items : items.filter((m) => m.sensorId === filterSensor),
    [items, filterSensor],
  );

  const startCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm(), sensorId: sensors[0]?.id ?? '' });
    setOpen(true);
  };
  const startEdit = (m: Measurement) => {
    setEditing(m);
    setForm({
      sensorId: m.sensorId,
      temperature: m.temperature?.toString() ?? '',
      humidity: m.humidity?.toString() ?? '',
      light: m.light == null ? 'unset' : m.light ? 'on' : 'off',
      timestamp: toLocalInput(m.timestamp),
    });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.sensorId) {
      toast.error('Оберіть сенсор');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        sensorId: form.sensorId,
        temperature: form.temperature === '' ? null : Number(form.temperature),
        humidity: form.humidity === '' ? null : Number(form.humidity),
        light: form.light === 'unset' ? null : form.light === 'on',
        timestamp: toIsoOrNull(form.timestamp),
      };
      if (editing) {
        await measurementsApi.update(editing.id, payload);
        toast.success('Вимір оновлено');
      } else {
        await measurementsApi.create(payload);
        toast.success('Вимір додано');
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
      await measurementsApi.remove(removeId);
      toast.success('Видалено');
      setRemoveId(null);
      await load();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Виміри"
        subtitle="Історія показників сенсорів складу."
        actions={
          <>
            <select
              className="input w-64"
              value={filterSensor}
              onChange={(e) => setFilterSensor(e.target.value)}
            >
              <option value="all">Усі сенсори</option>
              {sensors.map((s) => (
                <option key={s.id} value={s.id}>
                  {sensorName(s, storageMap)}
                </option>
              ))}
            </select>
            <button type="button" className="btn-secondary" onClick={load}>
              <Icon.Refresh style={{ width: 16, height: 16 }} /> Оновити
            </button>
            <button type="button" className="btn-primary" onClick={startCreate}>
              <Icon.Plus style={{ width: 16, height: 16 }} /> Додати
            </button>
          </>
        }
      />

      {loading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Немає вимірів"
          description="Поки що сенсори не надсилали даних."
          action={
            <button type="button" className="btn-primary" onClick={startCreate}>
              <Icon.Plus style={{ width: 16, height: 16 }} /> Додати вручну
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Час</th>
                <th>Сенсор</th>
                <th>T °C</th>
                <th>Вологість %</th>
                <th>Світло</th>
                <th className="text-right pr-4">Дії</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const sensor = sensorMap.get(m.sensorId);
                return (
                  <tr key={m.id}>
                    <td className="text-slate-700 whitespace-nowrap">
                      {formatDate(m.timestamp, true)}
                    </td>
                    <td>
                      <span className="text-slate-900 font-medium">
                        {sensorName(sensor, storageMap)}
                      </span>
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
                    <td className="text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5"
                          onClick={() => startEdit(m)}
                          aria-label="Редагувати"
                        >
                          <Icon.Edit style={{ width: 16, height: 16 }} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5 text-red-600 hover:text-red-700"
                          onClick={() => setRemoveId(m.id)}
                          aria-label="Видалити"
                        >
                          <Icon.Trash style={{ width: 16, height: 16 }} />
                        </button>
                      </div>
                    </td>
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
        title={editing ? 'Редагувати вимір' : 'Новий вимір'}
        size="lg"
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
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Сенсор">
            <Select
              required
              value={form.sensorId}
              onChange={(e) => setForm({ ...form, sensorId: e.target.value })}
            >
              <option value="" disabled>
                Оберіть…
              </option>
              {sensors.map((s) => (
                <option key={s.id} value={s.id}>
                  {sensorName(s, storageMap)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Час">
            <TextInput
              type="datetime-local"
              value={form.timestamp}
              onChange={(e) => setForm({ ...form, timestamp: e.target.value })}
            />
          </Field>
          <Field label="Температура (°C)">
            <TextInput
              type="number"
              step="0.1"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
            />
          </Field>
          <Field label="Вологість (%)">
            <TextInput
              type="number"
              step="0.1"
              min={0}
              max={100}
              value={form.humidity}
              onChange={(e) => setForm({ ...form, humidity: e.target.value })}
            />
          </Field>
          <Field label="Світло">
            <Select
              value={form.light}
              onChange={(e) =>
                setForm({ ...form, light: e.target.value as FormState['light'] })
              }
            >
              <option value="unset">— Не задано —</option>
              <option value="on">Увімкнено</option>
              <option value="off">Вимкнено</option>
            </Select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        message="Видалити цей вимір?"
        onClose={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        loading={removing}
      />
    </div>
  );
}
