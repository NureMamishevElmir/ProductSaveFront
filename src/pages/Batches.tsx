import { FormEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { Field, Select, TextInput } from '@/components/Field';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState, TableSkeleton } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';
import { batchesApi } from '@/api/batches';
import { productsApi } from '@/api/products';
import { storagesApi } from '@/api/storages';
import { extractApiError } from '@/api/client';
import {
  BatchStatus,
  ProductStatus,
  batchStatusLabel,
  productStatusLabel,
  type Batch,
  type BatchUpdatePayload,
  type Product,
  type Storage,
} from '@/types';
import { formatDate, toIsoOrNull, toLocalInput } from '@/utils/format';

interface FormState {
  productId: string;
  storageId: string;
  number: string;
  status: BatchStatus;
  productStatus: ProductStatus;
  arrival: string;
  departure: string;
  expiration: string;
}

const emptyForm = (): FormState => ({
  productId: '',
  storageId: '',
  number: '',
  status: BatchStatus.Arrived,
  productStatus: ProductStatus.Fresh,
  arrival: toLocalInput(new Date().toISOString()),
  departure: '',
  expiration: '',
});

export function BatchesPage() {
  const [items, setItems] = useState<Batch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [storages, setStorages] = useState<Storage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | BatchStatus>('all');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [b, p, s] = await Promise.all([
        batchesApi.list(),
        productsApi.list().catch(() => [] as Product[]),
        storagesApi.list().catch(() => [] as Storage[]),
      ]);
      setItems(b);
      setProducts(p);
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

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );
  const storageMap = useMemo(
    () => new Map(storages.map((s) => [s.id, s])),
    [storages],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((b) => {
      if (filterStatus !== 'all' && b.status !== filterStatus) return false;
      if (!q) return true;
      const product = productMap.get(b.productId);
      return (
        product?.name.toLowerCase().includes(q) ||
        String(b.number ?? '').includes(q)
      );
    });
  }, [items, search, filterStatus, productMap]);

  const startCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm(),
      productId: products[0]?.id ?? '',
      storageId: storages[0]?.id ?? '',
    });
    setOpen(true);
  };

  const startEdit = (b: Batch) => {
    setEditing(b);
    setForm({
      productId: b.productId,
      storageId: b.storageId,
      number: b.number?.toString() ?? '',
      status: b.status,
      productStatus: b.productStatus,
      arrival: toLocalInput(b.arrival),
      departure: toLocalInput(b.departure),
      expiration: toLocalInput(b.expiration),
    });
    setOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.productId || !form.storageId) {
      toast.error('Оберіть продукт і склад');
      return;
    }
    setSaving(true);
    try {
      const number = form.number === '' ? null : Number(form.number);
      if (editing) {
        const payload: BatchUpdatePayload = {
          productId: form.productId,
          storageId: form.storageId,
          status: form.status,
          productStatus: form.productStatus,
          number,
          arrival: toIsoOrNull(form.arrival),
          departure: toIsoOrNull(form.departure),
          expiration: toIsoOrNull(form.expiration),
        };
        await batchesApi.update(editing.id, payload);
        toast.success('Партію оновлено');
      } else {
        await batchesApi.create({
          productId: form.productId,
          storageId: form.storageId,
          status: form.status,
          productStatus: form.productStatus,
          number,
          arrival: toIsoOrNull(form.arrival) ?? new Date().toISOString(),
        });
        toast.success('Партію створено');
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
      await batchesApi.remove(removeId);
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
        title="Партії"
        subtitle="Стан партій, продукція, рух між складами."
        actions={
          <>
            <select
              className="input w-44"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value === 'all'
                    ? 'all'
                    : (Number(e.target.value) as BatchStatus),
                )
              }
            >
              <option value="all">Усі статуси</option>
              <option value={BatchStatus.Arrived}>
                {batchStatusLabel[BatchStatus.Arrived]}
              </option>
              <option value={BatchStatus.Departed}>
                {batchStatusLabel[BatchStatus.Departed]}
              </option>
              <option value={BatchStatus.None}>
                {batchStatusLabel[BatchStatus.None]}
              </option>
            </select>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук…"
              className="input w-56"
            />
            <button type="button" className="btn-primary" onClick={startCreate}>
              <Icon.Plus style={{ width: 16, height: 16 }} /> Нова партія
            </button>
          </>
        }
      />

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Партій не знайдено"
          description="Спробуйте змінити фільтри або створити нову партію."
          action={
            <button type="button" className="btn-primary" onClick={startCreate}>
              <Icon.Plus style={{ width: 16, height: 16 }} /> Нова партія
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>№</th>
                <th>Продукт</th>
                <th>Склад</th>
                <th>Статус</th>
                <th>Якість</th>
                <th>Прибуття</th>
                <th>Термін</th>
                <th className="text-right pr-4">Дії</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => {
                const product = productMap.get(b.productId);
                const storage = storageMap.get(b.storageId);
                const expired =
                  b.expiration && new Date(b.expiration).getTime() < Date.now();
                return (
                  <tr key={b.id}>
                    <td className="font-medium text-slate-900">
                      #{b.number ?? '—'}
                    </td>
                    <td className="text-slate-700">
                      {product?.name ?? '—'}
                    </td>
                    <td className="text-slate-500">
                      {storage?.name ?? '—'}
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
                    <td
                      className={`whitespace-nowrap ${
                        expired ? 'text-red-600 font-medium' : 'text-slate-500'
                      }`}
                    >
                      {formatDate(b.expiration)}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex gap-1">
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5"
                          onClick={() => startEdit(b)}
                          aria-label="Редагувати"
                        >
                          <Icon.Edit style={{ width: 16, height: 16 }} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost px-2 py-1.5 text-red-600 hover:text-red-700"
                          onClick={() => setRemoveId(b.id)}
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
        title={editing ? 'Редагувати партію' : 'Нова партія'}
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
          <Field label="Продукт">
            <Select
              required
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
            >
              <option value="" disabled>
                Оберіть…
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Склад">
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
          <Field label="Номер партії">
            <TextInput
              type="number"
              value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })}
              placeholder="напр. 42"
            />
          </Field>
          <Field label="Статус партії">
            <Select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: Number(e.target.value) as BatchStatus })
              }
            >
              <option value={BatchStatus.None}>{batchStatusLabel[BatchStatus.None]}</option>
              <option value={BatchStatus.Arrived}>
                {batchStatusLabel[BatchStatus.Arrived]}
              </option>
              <option value={BatchStatus.Departed}>
                {batchStatusLabel[BatchStatus.Departed]}
              </option>
            </Select>
          </Field>
          <Field label="Якість">
            <Select
              value={form.productStatus}
              onChange={(e) =>
                setForm({
                  ...form,
                  productStatus: Number(e.target.value) as ProductStatus,
                })
              }
            >
              <option value={ProductStatus.None}>
                {productStatusLabel[ProductStatus.None]}
              </option>
              <option value={ProductStatus.Fresh}>
                {productStatusLabel[ProductStatus.Fresh]}
              </option>
              <option value={ProductStatus.Spoiled}>
                {productStatusLabel[ProductStatus.Spoiled]}
              </option>
              <option value={ProductStatus.Deleted}>
                {productStatusLabel[ProductStatus.Deleted]}
              </option>
            </Select>
          </Field>
          <Field label="Прибуття">
            <TextInput
              type="datetime-local"
              value={form.arrival}
              onChange={(e) => setForm({ ...form, arrival: e.target.value })}
            />
          </Field>
          {editing && (
            <>
              <Field label="Відвантаження">
                <TextInput
                  type="datetime-local"
                  value={form.departure}
                  onChange={(e) => setForm({ ...form, departure: e.target.value })}
                />
              </Field>
              <Field label="Термін придатності">
                <TextInput
                  type="datetime-local"
                  value={form.expiration}
                  onChange={(e) => setForm({ ...form, expiration: e.target.value })}
                />
              </Field>
            </>
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        message="Видалити цю партію?"
        onClose={() => setRemoveId(null)}
        onConfirm={confirmRemove}
        loading={removing}
      />
    </div>
  );
}
