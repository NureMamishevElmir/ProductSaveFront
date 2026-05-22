import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { extractApiError } from '@/api/client';

export function LoginPage() {
  const { isAuthenticated, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    const from = (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname;
    return <Navigate to={from ?? '/'} replace />;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login({ phone, password });
      toast.success('Вхід виконано');
      navigate('/', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Не вдалося увійти'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-slate-50">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 justify-center mb-6">
          <div className="w-10 h-10 rounded-md bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold">P</span>
          </div>
          <div>
            <div className="text-base font-semibold text-slate-900">ProductSave</div>
            <div className="text-xs text-slate-500">Контроль складу</div>
          </div>
        </div>

        <div className="card p-6">
          <h1 className="text-lg font-semibold text-slate-900">Вхід</h1>
          <p className="mt-1 text-sm text-slate-500">
            Введіть номер телефону та пароль
          </p>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div>
              <label className="label">Телефон</label>
              <input
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+380…"
                className="input"
              />
            </div>

            <div>
              <label className="label">Пароль</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input"
              />
            </div>

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Заходимо…' : 'Увійти'}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-400">
          Немає облікового запису? Зверніться до адміністратора.
        </p>
      </div>
    </div>
  );
}
