import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Field, TextInput } from '@/components/Field';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, TableSkeleton } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';
import { productsApi } from '@/api/products';
import { extractApiError } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { UserRole, type Product, type ProductPayload } from '@/types';
import { formatDate } from '@/utils/format';

const empty: ProductPayload = { name: '', temperature: 4, humidity: 50 };

export function ProductsPage() {
  const { role } = useAuth();
  const isAdmin = role === UserRole.Admin;

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProductPayload>(empty);
  const [saving, setSaving] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await productsApi.list());
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((p) => p.name.toLowerCase().includes(q));
  }, [items, search]);

  const startCreate = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };

  const startEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, temperature: p.temperature, humidity: p.humidity });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await productsApi.update(editing.id, form);
        toast.success('Продукт оновлено');
      } else {
        await productsApi.create(form);
        toast.success('Продукт створено');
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
      await productsApi.remove(removeId);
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
        title="Продукти"
        subtitle="Каталог номенклатури та умов зберігання."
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
        <TableSkeleton rows={6} cols={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Поки що жодного продукту"
          description="Додайте перший продукт, щоб налаштувати умови зберігання."
          action={
            isAdmin && (
              <button type="button" className="btn-primary" onClick={startCreate}>
                <Icon.Plus style={{ width: 16, height: 16 }} /> Додати продукт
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
                <th>Температура</th>
                <th>Вологість</th>
                <th>Оновлено</th>
                {isAdmin && <th className="text-right pr-4">Дії</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="font-medium text-slate-900">{p.name}</td>
                  <td>
                    <Badge tone="rose">
                      <Icon.Thermometer style={{ width: 12, height: 12 }} />
                      {p.temperature.toFixed(1)} °C
                    </Badge>
                  </td>
                  <td>
                    <Badge tone="sky">
                      <Icon.Drop style={{ width: 12, height: 12 }} />
                      {p.humidity.toFixed(0)} %
                    </Badge>
                  </td>
                  <td className="text-slate-500">{formatDate(p.updatedAt)}</td>
                  {isAdmin && (
                    <td className="text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5"
                          onClick={() => startEdit(p)}
                          aria-label="Редагувати"
                        >
                          <Icon.Edit style={{ width: 16, height: 16 }} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5 text-red-600 hover:text-red-700"
                          onClick={() => setRemoveId(p.id)}
                          aria-label="Видалити"
                        >
                          <Icon.Trash style={{ width: 16, height: 16 }} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Редагувати продукт' : 'Новий продукт'}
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
          <div className="grid grid-cols-2 gap-3">
            <Field label="Температура (°C)" hint="Норма від -25 до 40">
              <TextInput
                required
                type="number"
                step="0.1"
                value={form.temperature}
                onChange={(e) =>
                  setForm({ ...form, temperature: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Вологість (%)">
              <TextInput
                required
                type="number"
                step="1"
                min={0}
                max={100}
                value={form.humidity}
                onChange={(e) =>
                  setForm({ ...form, humidity: Number(e.target.value) })
                }
              />
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        message="Видалити цей продукт? Цю дію не можна скасувати."
        onClose={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        loading={removing}
      />
    </div>
  );
}
