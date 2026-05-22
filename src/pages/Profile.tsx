import { FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Field, TextInput } from '@/components/Field';
import { Badge } from '@/components/Badge';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/api/auth';
import { extractApiError } from '@/api/client';
import { UserRole, userRoleLabel } from '@/types';
import { formatDate } from '@/utils/format';

export function ProfilePage() {
  const { payload, role, currentUser, logout } = useAuth();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Новий пароль має містити щонайменше 8 символів');
      return;
    }
    if (newPassword !== confirm) {
      toast.error('Паролі не збігаються');
      return;
    }
    setSaving(true);
    try {
      await authApi.changePassword({ oldPassword, newPassword });
      toast.success('Пароль оновлено. Увійдіть знову.');
      setOldPassword('');
      setNewPassword('');
      setConfirm('');
      setTimeout(logout, 600);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const fullName = currentUser
    ? `${currentUser.name} ${currentUser.surname}`.trim()
    : '—';
  const initials = currentUser
    ? `${currentUser.name[0] ?? ''}${currentUser.surname[0] ?? ''}`.toUpperCase()
    : '?';
  const expiresAt = payload?.exp ? new Date(payload.exp * 1000).toISOString() : null;

  return (
    <div>
      <PageHeader title="Профіль" subtitle="Дані поточної сесії та зміна пароля." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-base font-semibold text-slate-700">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-900 truncate">
                {fullName}
              </div>
              <div className="text-xs text-slate-500">
                {currentUser?.phone ?? '—'}
              </div>
            </div>
          </div>

          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Роль</dt>
              <dd>
                <Badge
                  tone={
                    role === UserRole.Admin
                      ? 'violet'
                      : role === UserRole.Manager
                      ? 'blue'
                      : 'slate'
                  }
                >
                  {role !== null ? userRoleLabel[role] : '—'}
                </Badge>
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Створено</dt>
              <dd className="text-slate-700">
                {formatDate(currentUser?.createdAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Сесія до</dt>
              <dd className="text-slate-700">{formatDate(expiresAt, true)}</dd>
            </div>
          </dl>
        </div>

        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Зміна пароля</h2>
          <p className="mt-1 text-sm text-slate-500">
            Після зміни сесія завершиться — увійдіть із новим паролем.
          </p>

          <form
            onSubmit={submit}
            className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <Field label="Поточний пароль">
              <TextInput
                required
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />
            </Field>
            <div className="hidden sm:block" />
            <Field label="Новий пароль" hint="Мінімум 8 символів">
              <TextInput
                required
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </Field>
            <Field label="Підтвердження">
              <TextInput
                required
                type="password"
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </Field>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setOldPassword('');
                  setNewPassword('');
                  setConfirm('');
                }}
              >
                Очистити
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Збереження…' : 'Змінити'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
