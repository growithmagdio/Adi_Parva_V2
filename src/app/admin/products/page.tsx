'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PlusCircle, Search, Pencil, Trash2, Eye, EyeOff, Copy } from 'lucide-react';
import { backend } from '@/lib/admin/backend';
import type { Product } from '@/lib/data/types';
import { useAdmin } from '@/components/admin/admin-provider';
import { useProducts } from '@/components/admin/use-admin-data';
import { Button, Card, EmptyState, PageHeader, Spinner, StatusBadge, inputCls, stockLabel, stockTone } from '@/components/admin/ui';
import { Thumb } from '@/components/admin/thumb';
import { SECTIONS, formatINR, newProductCode, sectionOf, styleOf } from '@/lib/admin/catalog';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

function ProductsInner() {
  const params = useSearchParams();
  const { notify } = useAdmin();
  const { data: products, setData, loading, error, reload } = useProducts();
  const [q, setQ] = React.useState('');
  const [section, setSection] = React.useState('all');
  const [status, setStatus] = React.useState(params.get('status') || 'all');
  const [toDelete, setToDelete] = React.useState<Product | null>(null);

  const filtered = products.filter((p) => {
    if (section !== 'all' && p.collection !== section) return false;
    if (status !== 'all' && p.status !== status) return false;
    if (q) {
      const needle = q.toLowerCase();
      return p.name.toLowerCase().includes(needle) || (p.code || '').toLowerCase().includes(needle);
    }
    return true;
  });

  const update = async (p: Product) => {
    try {
      await backend.saveProduct(p);
      setData((list) => list.map((x) => (x.id === p.id ? p : x)));
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not save.', 'error');
    }
  };

  const toggleLive = async (p: Product) => {
    const next: Product = { ...p, status: p.status === 'live' ? 'draft' : 'live' };
    await update(next);
    notify(next.status === 'live' ? `"${p.name}" is now on the website.` : `"${p.name}" is hidden from the website.`);
  };

  const duplicate = async (p: Product) => {
    const id = `prod-${Date.now()}`;
    const copy: Product = {
      ...p,
      id,
      slug: `${p.slug}-copy-${id.slice(-4)}`,
      name: `${p.name} (copy)`,
      code: newProductCode(),
      status: 'draft',
      createdAt: new Date().toISOString(),
      variants: p.variants.map((v, i) => ({ ...v, id: `var-${id}-${i}` })),
    };
    try {
      await backend.saveProduct(copy);
      setData((list) => [copy, ...list]);
      notify('Copy created as a hidden draft. Edit it, then show it on the website.');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not duplicate.', 'error');
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    try {
      await backend.deleteProduct(toDelete.id);
      setData((list) => list.filter((x) => x.id !== toDelete.id));
      notify(`"${toDelete.name}" deleted.`);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not delete.', 'error');
    } finally {
      setToDelete(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${products.length} products · ${products.filter((p) => p.status === 'live').length} showing on the website`}
        actions={
          <Button href="/admin/products/new">
            <PlusCircle className="w-4 h-4" /> Add product
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col md:flex-row gap-3 p-4 border-b border-[#EADFCB]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7D74]" />
            <input className={inputCls + ' pl-10'} placeholder="Search by name or code" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
          </div>
          <select className={inputCls + ' md:w-56'} value={section} onChange={(e) => setSection(e.target.value)} aria-label="Filter by section">
            <option value="all">All sections</option>
            {SECTIONS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.label}
              </option>
            ))}
          </select>
          <select className={inputCls + ' md:w-48'} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by visibility">
            <option value="all">Shown &amp; hidden</option>
            <option value="live">Shown on website</option>
            <option value="draft">Hidden (draft)</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {loading ? (
          <div className="py-16 grid place-items-center">
            <Spinner className="w-7 h-7" />
          </div>
        ) : error ? (
          <EmptyState title="Products could not load" body={error} action={<Button variant="secondary" onClick={reload}>Try again</Button>} />
        ) : filtered.length === 0 ? (
          products.length === 0 ? (
            <EmptyState
              title="No products yet"
              body="The website is showing the built-in sample pieces for now. As soon as you add your first product, the shop shows only your products. To edit the samples instead, go to Settings → Copy sample products into the database."
              action={<Button href="/admin/products/new">Add product</Button>}
            />
          ) : (
            <EmptyState title="Nothing matches" body="Try a different search or section." />
          )
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[12px] uppercase tracking-wide text-[#8B7D74] border-b border-[#EADFCB]">
                    <th className="py-3 pl-5 pr-3 font-semibold">Product</th>
                    <th className="py-3 px-3 font-semibold">Section</th>
                    <th className="py-3 px-3 font-semibold text-right">Price</th>
                    <th className="py-3 px-3 font-semibold">Stock</th>
                    <th className="py-3 px-3 font-semibold">Website</th>
                    <th className="py-3 pr-5 pl-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E8DA]">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FBF6EE]">
                      <td className="py-3 pl-5 pr-3">
                        <Link href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`} className="flex items-center gap-3 min-w-0">
                          <Thumb src={p.images[0]} alt={p.name} size={52} />
                          <span className="min-w-0">
                            <span className="block text-[14px] font-medium text-[#2A1B17] truncate max-w-[300px] hover:underline">{p.name}</span>
                            <span className="block text-[12px] text-[#8B7D74]">{p.code || '—'}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-[13px]">
                        {sectionOf(p.collection)?.label || '—'}
                        <span className="block text-[12px] text-[#8B7D74]">{styleOf(p)}</span>
                      </td>
                      <td className="py-3 px-3 text-right text-[14px] tabular-nums">
                        {formatINR(p.price)}
                        {p.compareAtPrice ? <span className="block text-[12px] text-[#8B7D74] line-through">{formatINR(p.compareAtPrice)}</span> : null}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge tone={stockTone(p.totalStock, p.lowStockThreshold)}>{stockLabel(p.totalStock, p.lowStockThreshold)}</StatusBadge>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge tone={p.status === 'live' ? 'ok' : 'muted'}>{p.status === 'live' ? 'Shown' : p.status === 'draft' ? 'Hidden' : 'Archived'}</StatusBadge>
                      </td>
                      <td className="py-3 pr-5 pl-3">
                        <RowActions p={p} onToggle={toggleLive} onDuplicate={duplicate} onDelete={setToDelete} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="md:hidden divide-y divide-[#F1E8DA]">
              {filtered.map((p) => (
                <li key={p.id} className="p-4 flex gap-3">
                  <Link href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`}>
                    <Thumb src={p.images[0]} alt={p.name} size={68} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`} className="block text-[14px] font-medium text-[#2A1B17] leading-snug">
                      {p.name}
                    </Link>
                    <p className="text-[12.5px] text-[#8B7D74]">
                      {sectionOf(p.collection)?.label} · {formatINR(p.price)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <StatusBadge tone={stockTone(p.totalStock, p.lowStockThreshold)}>{stockLabel(p.totalStock, p.lowStockThreshold)}</StatusBadge>
                      <StatusBadge tone={p.status === 'live' ? 'ok' : 'muted'}>{p.status === 'live' ? 'Shown' : 'Hidden'}</StatusBadge>
                    </div>
                    <div className="mt-2 -ml-2">
                      <RowActions p={p} onToggle={toggleLive} onDuplicate={duplicate} onDelete={setToDelete} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this product?"
        body={toDelete ? `"${toDelete.name}" will be removed from the website and the admin. This cannot be undone. To keep it but hide it, use "Hide" instead.` : ''}
        confirmLabel="Delete product"
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
      />
    </>
  );
}

function RowActions({
  p,
  onToggle,
  onDuplicate,
  onDelete,
}: {
  p: Product;
  onToggle: (p: Product) => void;
  onDuplicate: (p: Product) => void;
  onDelete: (p: Product) => void;
}) {
  const btn = 'inline-flex items-center gap-1 h-8 px-2 rounded-md text-[12.5px] text-[#5D010A] hover:bg-[#F5ECDD] cursor-pointer';
  return (
    <div className="flex flex-wrap items-center md:justify-end gap-0.5">
      <Link href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`} className={btn}>
        <Pencil className="w-3.5 h-3.5" /> Edit
      </Link>
      <button className={btn} onClick={() => onToggle(p)}>
        {p.status === 'live' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        {p.status === 'live' ? 'Hide' : 'Show'}
      </button>
      <button className={btn} onClick={() => onDuplicate(p)} aria-label={`Duplicate ${p.name}`}>
        <Copy className="w-3.5 h-3.5" />
      </button>
      <button className={btn + ' text-[#B3261E] hover:bg-[#FBE9E7]'} onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`}>
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <React.Suspense fallback={<Spinner />}>
      <ProductsInner />
    </React.Suspense>
  );
}
