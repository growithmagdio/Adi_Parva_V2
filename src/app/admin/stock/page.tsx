'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Minus, Plus, PackagePlus, History } from 'lucide-react';
import { backend } from '@/lib/admin/backend';
import type { Product, ProductVariant, StockMovement } from '@/lib/data/types';
import { useAdmin } from '@/components/admin/admin-provider';
import { useAdminData, useProducts } from '@/components/admin/use-admin-data';
import { Button, Card, EmptyState, Field, PageHeader, Spinner, StatusBadge, inputCls, stockLabel, stockTone, cx } from '@/components/admin/ui';
import { Thumb } from '@/components/admin/thumb';
import { SECTIONS, sectionOf } from '@/lib/admin/catalog';

const REASONS: Array<{ value: StockMovement['reason']; label: string; sign: 1 | -1 }> = [
  { value: 'restock', label: 'New stock arrived', sign: 1 },
  { value: 'return', label: 'Customer return', sign: 1 },
  { value: 'sale', label: 'Sold (shop or offline)', sign: -1 },
  { value: 'damaged', label: 'Damaged or lost', sign: -1 },
  { value: 'adjustment', label: 'Correction after counting', sign: 1 },
];

const reasonLabel = (r: string) => (r === 'initial' ? 'Opening stock' : REASONS.find((x) => x.value === r)?.label || r);

function StockInner() {
  const params = useSearchParams();
  const { notify } = useAdmin();
  const { data: products, setData, loading } = useProducts();
  const history = useAdminData(() => backend.listStockMovements(), [] as StockMovement[]);
  const [q, setQ] = React.useState('');
  const [section, setSection] = React.useState('all');
  const [filter, setFilter] = React.useState(params.get('filter') || 'all');
  const [busy, setBusy] = React.useState<string>('');
  const [receiving, setReceiving] = React.useState<{ p: Product; v: ProductVariant } | null>(null);
  const [tab, setTab] = React.useState<'stock' | 'history'>('stock');

  const rows = products
    .filter((p) => p.status !== 'archived')
    .flatMap((p) => (p.variants.length ? p.variants : [{ id: '', label: p.materialFinish || 'Standard', stock: p.totalStock } as ProductVariant]).map((v) => ({ p, v })))
    .filter(({ p, v }) => {
      if (section !== 'all' && p.collection !== section) return false;
      const t = p.lowStockThreshold ?? 3;
      if (filter === 'low' && !(v.stock > 0 && v.stock <= t)) return false;
      if (filter === 'out' && v.stock > 0) return false;
      if (q) {
        const n = q.toLowerCase();
        return p.name.toLowerCase().includes(n) || (p.code || '').toLowerCase().includes(n);
      }
      return true;
    });

  const change = async (p: Product, v: ProductVariant, delta: number, reason: StockMovement['reason'], note = '') => {
    const key = `${p.id}:${v.id}`;
    setBusy(key);
    try {
      const updated = await backend.adjustStock(p.id, v.id, delta, reason, note);
      setData((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      history.reload();
      return updated;
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not update stock.', 'error');
    } finally {
      setBusy('');
    }
  };

  return (
    <>
      <PageHeader title="Stock" subtitle="Add new stock when it arrives, and correct counts. Every change is recorded in the history." />

      <div className="flex gap-1 border-b border-[#EADFCB]">
        {(['stock', 'history'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cx('px-4 h-10 text-[14px] font-medium border-b-2 -mb-px cursor-pointer', tab === t ? 'border-[#A96B0B] text-[#3D0006]' : 'border-transparent text-[#6B5E55] hover:text-[#2A1B17]')}
          >
            {t === 'stock' ? 'Stock levels' : 'History'}
          </button>
        ))}
      </div>

      {tab === 'history' ? (
        <Card>
          {history.loading ? (
            <div className="py-16 grid place-items-center">
              <Spinner className="w-7 h-7" />
            </div>
          ) : history.data.length === 0 ? (
            <EmptyState title="No stock changes yet" body="When you add or remove stock, each change shows here with the date and reason." />
          ) : (
            <ul className="divide-y divide-[#F1E8DA]">
              {history.data.slice(0, 200).map((m) => (
                <li key={m.id} className="flex items-center gap-4 px-5 py-3 text-[13.5px]">
                  <History className="w-4 h-4 text-[#B4A79C] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{m.productName}</p>
                    <p className="text-[12.5px] text-[#8B7D74]">
                      {reasonLabel(m.reason)}
                      {m.note ? ` · ${m.note}` : ''} · {new Date(m.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <span className={cx('font-semibold tabular-nums', m.changeQty >= 0 ? 'text-[#167A52]' : 'text-[#B3261E]')}>
                    {m.changeQty >= 0 ? '+' : ''}
                    {m.changeQty}
                  </span>
                  <span className="hidden sm:block w-20 text-right text-[12.5px] text-[#8B7D74] tabular-nums">
                    {m.stockBefore} → {m.stockAfter}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : (
        <Card>
          <div className="flex flex-col md:flex-row gap-3 p-4 border-b border-[#EADFCB]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7D74]" />
              <input className={inputCls + ' pl-10'} placeholder="Search by name or code" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search stock" />
            </div>
            <select className={inputCls + ' md:w-52'} value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section">
              <option value="all">All sections</option>
              {SECTIONS.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.label}
                </option>
              ))}
            </select>
            <select className={inputCls + ' md:w-44'} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Stock level">
              <option value="all">All stock levels</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
          </div>

          {loading ? (
            <div className="py-16 grid place-items-center">
              <Spinner className="w-7 h-7" />
            </div>
          ) : rows.length === 0 ? (
            <EmptyState title="Nothing to show" body={filter === 'all' ? 'Add a product first.' : 'No products at this stock level.'} />
          ) : (
            <ul className="divide-y divide-[#F1E8DA]">
              {rows.map(({ p, v }) => {
                const key = `${p.id}:${v.id}`;
                return (
                  <li key={key} className="flex flex-wrap items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3">
                    <Thumb src={p.images[0]} alt={p.name} size={52} />
                    <div className="min-w-0 flex-1 basis-[180px]">
                      <Link href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`} className="block text-[14px] font-medium truncate hover:underline">
                        {p.name}
                      </Link>
                      <p className="text-[12.5px] text-[#8B7D74] truncate">
                        {sectionOf(p.collection)?.label} · {v.sizeLabel || v.label}
                      </p>
                    </div>
                    <StatusBadge tone={stockTone(v.stock, p.lowStockThreshold)}>{stockLabel(v.stock, p.lowStockThreshold)}</StatusBadge>
                    <div className="flex items-center gap-1.5 ml-auto">
                      <button
                        aria-label={`Remove one ${p.name}`}
                        disabled={busy === key || v.stock <= 0 || !v.id}
                        onClick={() => change(p, v, -1, 'adjustment', 'Quick -1')}
                        className="grid place-items-center w-9 h-9 rounded-lg border border-[#E0D2BC] hover:border-[#A96B0B] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-semibold tabular-nums">{busy === key ? <Spinner className="w-4 h-4" /> : v.stock}</span>
                      <button
                        aria-label={`Add one ${p.name}`}
                        disabled={busy === key || !v.id}
                        onClick={() => change(p, v, 1, 'adjustment', 'Quick +1')}
                        className="grid place-items-center w-9 h-9 rounded-lg border border-[#E0D2BC] hover:border-[#A96B0B] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <Button size="sm" variant="secondary" className="ml-1" onClick={() => setReceiving({ p, v })} disabled={!v.id}>
                        <PackagePlus className="w-4 h-4" /> <span className="hidden sm:inline">Update</span>
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {receiving && (
        <StockDialog
          p={receiving.p}
          v={receiving.v}
          onClose={() => setReceiving(null)}
          onSubmit={async (delta, reason, note) => {
            const done = await change(receiving.p, receiving.v, delta, reason, note);
            if (done) {
              notify(`Stock for "${receiving.p.name}" updated.`);
              setReceiving(null);
            }
          }}
        />
      )}
    </>
  );
}

function StockDialog({
  p,
  v,
  onClose,
  onSubmit,
}: {
  p: Product;
  v: ProductVariant;
  onClose: () => void;
  onSubmit: (delta: number, reason: StockMovement['reason'], note: string) => Promise<void>;
}) {
  const [reason, setReason] = React.useState<StockMovement['reason']>('restock');
  const [qty, setQty] = React.useState('');
  const [count, setCount] = React.useState(String(v.stock));
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const isCount = reason === 'adjustment';
  const sign = REASONS.find((r) => r.value === reason)?.sign || 1;
  const delta = isCount ? Number(count || 0) - v.stock : sign * Number(qty || 0);
  const valid = isCount ? count !== '' : Number(qty) > 0;
  const after = Math.max(0, v.stock + delta);

  return (
    <div className="fixed inset-0 z-[90] grid place-items-end sm:place-items-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="stock-title">
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />
      <form
        className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-white p-6 shadow-2xl space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid || delta === 0) return;
          setBusy(true);
          await onSubmit(delta, reason, note);
          setBusy(false);
        }}
      >
        <div>
          <h2 id="stock-title" className="font-serif text-[22px] text-[#3D0006]">
            Update stock
          </h2>
          <p className="text-[13.5px] text-[#6B5E55]">
            {p.name} · {v.sizeLabel || v.label} · now <strong>{v.stock}</strong>
          </p>
        </div>
        <Field label="What happened?" htmlFor="reason">
          <select id="reason" className={inputCls} value={reason} onChange={(e) => setReason(e.target.value as StockMovement['reason'])}>
            {REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>
        {isCount ? (
          <Field label="Pieces you counted" htmlFor="count">
            <input id="count" autoFocus inputMode="numeric" className={inputCls} value={count} onChange={(e) => setCount(e.target.value.replace(/[^\d]/g, ''))} />
          </Field>
        ) : (
          <Field label={sign > 0 ? 'How many pieces to add?' : 'How many pieces to remove?'} htmlFor="qty">
            <input id="qty" autoFocus inputMode="numeric" className={inputCls} value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d]/g, ''))} placeholder="0" />
          </Field>
        )}
        <Field label="Note" htmlFor="note" hint="Optional, e.g. supplier name or bill number">
          <input id="note" className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <p className="text-[13.5px] text-[#2A1B17]">
          Stock after saving: <strong>{after}</strong>
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!valid || delta === 0 || busy}>
            {busy && <Spinner className="w-4 h-4 border-white/40 border-t-white" />} Save stock
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function StockPage() {
  return (
    <React.Suspense fallback={<Spinner />}>
      <StockInner />
    </React.Suspense>
  );
}
