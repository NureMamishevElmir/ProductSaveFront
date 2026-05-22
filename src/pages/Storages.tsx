import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Field, TextInput } from '@/components/Field';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, TableSkeleton } from '@/components/EmptyState';
import { storagesApi } from '@/api/storages';
import { batchesApi } from '@/api/batches';
import { sensorsApi } from '@/api/sensors';
import { usersApi } from '@/api/users';
import { extractApiError } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import {
  UserRole,
  type Batch,
  type Sensor,
  type Storage,
  type StoragePayload,
  type User,
} from '@/types';

const empty: StoragePayload = { name: '', address: '' };

export function StoragesPage() {
  const { role } = useAuth();
  const isAdmin = role === UserRole.Admin;

  const [items, setItems] = useState<Storage[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Storage | null>(null);
  const [form, setForm] = useState<StoragePayload>(empty);
  const [saving, setSaving] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [st, b, se, u] = await Promise.all([
        storagesApi.list(),
        batchesApi.list().catch(() => [] as Batch[]),
        sensorsApi.list().catch(() => [] as Sensor[]),
        usersApi.list().catch(() => [] as User[]),
      ]);
      setItems(st);
      setBatches(b);
      setSensors(se);
      setUsers(u);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const map = new Map<string, { batches: number; sensors: number; users: number }>();
    const ensure = (id: string) => {
      let c = map.get(id);
      if (!c) {
        c = { batches: 0, sensors: 0, users: 0 };
        map.set(id, c);
      }
      return c;
    };
    for (const b of batches) ensure(b.storageId).batches++;
    for (const s of sensors) ensure(s.storageId).sensors++;
    for (const u of users) if (u.storageId) ensure(u.storageId).users++;
    return map;
  }, [batches, sensors, users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q),
    );
  }, [items, search]);

  const startCreate = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };
  const startEdit = (s: Storage) => {
    setEditing(s);
    setForm({ name: s.name, address: s.address });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await storagesApi.update(editing.id, form);
        toast.success('Склад оновлено');
      } else {
        await storagesApi.create(form);
        toast.success('Склад створено');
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
      await storagesApi.remove(removeId);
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
        title="Склади"
        subtitle="Локації зберігання та їхній стан."
        actions={
          <>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук…"
              className="input w-56"
            />
            {isAdmin && (
              <button type="button" className="btn-primary" onClick={startCreate}>
                <Icon.Plus style={{ width: 16, height: 16 }} /> Новий
              </button>
            )}
          </>
        }
      />

      {loading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Складів ще немає"
          description="Створіть перший склад, щоб додавати партії та сенсори."
          action={
            isAdmin && (
              <button type="button" className="btn-primary" onClick={startCreate}>
                <Icon.Plus style={{ width: 16, height: 16 }} /> Додати склад
              </button>
            )
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => {
            const c = counts.get(s.id) ?? { batches: 0, sensors: 0, users: 0 };
            return (
              <div key={s.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Icon.Warehouse style={{ width: 18, height: 18 }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">
                        {s.name}
                      </h3>
                      <p className="text-sm text-slate-500 truncate">
                        {s.address}
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1">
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
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-md bg-slate-50 border border-slate-200 py-2">
                    <div className="text-[11px] text-slate-500 uppercase tracking-wide">
                      Партій
                    </div>
                    <div className="text-base font-semibold text-slate-900">
                      {c.batches}
                    </div>
                  </div>
                  <div className="rounded-md bg-slate-50 border border-slate-200 py-2">
                    <div className="text-[11px] text-slate-500 uppercase tracking-wide">
                      Сенсорів
                    </div>
                    <div className="text-base font-semibold text-slate-900">
                      {c.sensors}
                    </div>
                  </div>
                  <div className="rounded-md bg-slate-50 border border-slate-200 py-2">
                    <div className="text-[11px] text-slate-500 uppercase tracking-wide">
                      Прац.
                    </div>
                    <div className="text-base font-semibold text-slate-900">
                      {c.users}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Редагувати склад' : 'Новий склад'}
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
          <Field label="Назва">
            <TextInput
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Адреса">
            <TextInput
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        message="Видалити цей склад?"
        onClose={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        loading={removing}
      />
    </div>
  );
}
