import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Field, Select, TextInput } from '@/components/Field';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, TableSkeleton } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';
import { usersApi } from '@/api/users';
import { storagesApi } from '@/api/storages';
import { extractApiError } from '@/api/client';
import {
  UserRole,
  userRoleLabel,
  type Storage,
  type User,
  type UserCreatePayload,
  type UserUpdatePayload,
} from '@/types';
import { formatDate } from '@/utils/format';

interface FormState {
  name: string;
  surname: string;
  phone: string;
  password: string;
  role: UserRole;
  storageId: string;
}

const emptyForm = (): FormState => ({
  name: '',
  surname: '',
  phone: '',
  password: '',
  role: UserRole.Worker,
  storageId: '',
});

export function UsersPage() {
  const [items, setItems] = useState<User[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | UserRole>('all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [u, s] = await Promise.all([
        usersApi.list(),
        storagesApi.list().catch(() => [] as Storage[]),
      ]);
      setItems(u);
      setStorages(s);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const storageMap = useMemo(() => new Map(storages.map((s) => [s.id, s])), [storages]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((u) => {
      if (filterRole !== 'all' && u.role !== filterRole) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.surname.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
      );
    });
  }, [items, search, filterRole]);

  const startCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm(), storageId: storages[0]?.id ?? '' });
    setOpen(true);
  };
  const startEdit = (u: User) => {
    setEditing(u);
    setForm({
      name: u.name,
      surname: u.surname,
      phone: u.phone,
      password: '',
      role: u.role,
      storageId: u.storageId ?? '',
    });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const payload: UserUpdatePayload = {
          name: form.name,
          surname: form.surname,
          phone: form.phone,
          role: form.role,
          storageId: form.storageId,
        };
        await usersApi.update(editing.id, payload);
        toast.success('Користувача оновлено');
      } else {
        const payload: UserCreatePayload = {
          name: form.name,
          surname: form.surname,
          phone: form.phone,
          password: form.password,
          role: form.role,
          storageId: form.storageId || null,
        };
        await usersApi.create(payload);
        toast.success('Користувача створено');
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
      await usersApi.remove(removeId);
      toast.success('Видалено');
      setRemoveId(null);
      await load();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setRemoving(false);
    }
  };

  const roleTone = (r: UserRole) =>
    r === UserRole.Admin ? 'violet' : r === UserRole.Manager ? 'blue' : 'slate';

  return (
    <div>
      <PageHeader
        title="Користувачі"
        subtitle="Працівники, менеджери та адміністратори системи."
        actions={
          <>
            <select
              className="input w-44"
              value={filterRole}
              onChange={(e) =>
                setFilterRole(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as UserRole),
                )
              }
            >
              <option value="all">Усі ролі</option>
              <option value={UserRole.Worker}>{userRoleLabel[UserRole.Worker]}</option>
              <option value={UserRole.Manager}>{userRoleLabel[UserRole.Manager]}</option>
              <option value={UserRole.Admin}>{userRoleLabel[UserRole.Admin]}</option>
            </select>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук…"
              className="input w-56"
            />
            <button type="button" className="btn-primary" onClick={startCreate}>
              <Icon.Plus style={{ width: 16, height: 16 }} /> Новий
            </button>
          </>
        }
      />

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState title="Користувачів не знайдено" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Користувач</th>
                <th>Телефон</th>
                <th>Роль</th>
                <th>Склад</th>
                <th>Створено</th>
                <th className="text-right pr-4">Дії</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const storage = u.storageId ? storageMap.get(u.storageId) : undefined;
                const initials = `${u.name[0] ?? ''}${u.surname[0] ?? ''}`.toUpperCase();
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700">
                          {initials || '?'}
                        </div>
                        <div className="font-medium text-slate-900">
                          {u.name} {u.surname}
                        </div>
                      </div>
                    </td>
                    <td className="text-slate-700">{u.phone}</td>
                    <td>
                      <Badge tone={roleTone(u.role)}>{userRoleLabel[u.role]}</Badge>
                    </td>
                    <td className="text-slate-500">
                      {storage?.name ?? '—'}
                    </td>
                    <td className="text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5"
                          onClick={() => startEdit(u)}
                          aria-label="Редагувати"
                        >
                          <Icon.Edit style={{ width: 16, height: 16 }} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5 text-red-600 hover:text-red-700"
                          onClick={() => setRemoveId(u.id)}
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
        title={editing ? 'Редагувати користувача' : 'Новий користувач'}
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
          <Field label="Імʼя">
            <TextInput
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Прізвище">
            <TextInput
              required
              value={form.surname}
              onChange={(e) => setForm({ ...form, surname: e.target.value })}
            />
          </Field>
          <Field label="Телефон">
            <TextInput
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+380…"
            />
          </Field>
          <Field label="Роль">
            <Select
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: Number(e.target.value) as UserRole })
              }
            >
              <option value={UserRole.Worker}>{userRoleLabel[UserRole.Worker]}</option>
              <option value={UserRole.Manager}>{userRoleLabel[UserRole.Manager]}</option>
              <option value={UserRole.Admin}>{userRoleLabel[UserRole.Admin]}</option>
            </Select>
          </Field>
          <Field label="Склад">
            <Select
              value={form.storageId}
              onChange={(e) => setForm({ ...form, storageId: e.target.value })}
            >
              <option value="">— Не закріплено —</option>
              {storages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          {!editing && (
            <Field label="Пароль" hint="Мінімум 8 символів">
              <TextInput
                required
                type="password"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Field>
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        message="Видалити цього користувача?"
        onClose={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        loading={removing}
      />
    </div>
  );
}
