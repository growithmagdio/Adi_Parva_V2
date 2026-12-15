'use client';

import * as React from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { backend } from '@/lib/admin/backend';
import type { Order, OrderStatus } from '@/lib/data/types';
import { useAdmin } from '@/components/admin/admin-provider';
import { useAdminData } from '@/components/admin/use-admin-data';
import { Card, EmptyState, PageHeader, Spinner, StatusBadge, inputCls, cx } from '@/components/admin/ui';
import { Thumb } from '@/components/admin/thumb';
import { formatINR } from '@/lib/admin/catalog';

const STATUSES: Array<{ value: OrderStatus; label: string; tone: 'ok' | 'warn' | 'risk' | 'info' | 'muted' }> = [
  { value: 'pending', label: 'New', tone: 'warn' },
  { value: 'confirmed', label: 'Confirmed', tone: 'warn' },
  { value: 'shipped', label: 'Shipped', tone: 'info' },
  { value: 'delivered', label: 'Delivered', tone: 'ok' },
  { value: 'cancelled', label: 'Cancelled', tone: 'risk' },
  { value: 'returned', label: 'Returned', tone: 'risk' },
];
const meta = (s: OrderStatus) => STATUSES.find((x) => x.value === s) || STATUSES[0];

export default function OrdersPage() {
  const { notify } = useAdmin();
  const { data: orders, setData, loading, error } = useAdminData(() => backend.listOrders(), [] as Order[]);
  const [open, setOpen] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState('all');
  const [q, setQ] = React.useState('');

  const list = orders.filter((o) => {
    if (status !== 'all' && o.status !== status) return false;
    if (q) {
      const n = q.toLowerCase();
      return o.id.toLowerCase().includes(n) || o.customerName.toLowerCase().includes(n) || (o.customerPhone || '').includes(n);
    }
    return true;
  });

  const setOrderStatus = async (o: Order, s: OrderStatus) => {
    try {
      const updated = await backend.updateOrderStatus(o.id, s, `Marked ${meta(s).label.toLowerCase()} by admin`);
      setData((l) => l.map((x) => (x.id === o.id ? updated : x)));
      notify(`Order ${o.id} marked ${meta(s).label.toLowerCase()}.`);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not update the order.', 'error');
    }
  };

  return (
    <>
      <PageHeader title="Orders" subtitle="Orders placed on the website. Online payments are added when the payment gateway is connected." />
      <Card>
        <div className="flex flex-col md:flex-row gap-3 p-4 border-b border-[#EADFCB]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7D74]" />
            <input className={inputCls + ' pl-10'} placeholder="Search order number, name or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
          </div>
          <select className={inputCls + ' md:w-52'} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Order status">
            <option value="all">All orders</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        {loading ? (
          <div className="py-16 grid place-items-center">
            <Spinner className="w-7 h-7" />
          </div>
        ) : error ? (
          <EmptyState title="Orders could not load" body={error} />
        ) : list.length === 0 ? (
          <EmptyState title="No orders yet" body="When customers place orders on the website they appear here." />
        ) : (
          <ul className="divide-y divide-[#F1E8DA]">
            {list.map((o) => {
              const m = meta(o.status);
              const isOpen = open === o.id;
              return (
                <li key={o.id}>
                  <button onClick={() => setOpen(isOpen ? null : o.id)} className="w-full flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 text-left hover:bg-[#FBF6EE] cursor-pointer" aria-expanded={isOpen}>
                    <span className="font-semibold text-[14px] w-28">#{o.id}</span>
                    <span className="flex-1 min-w-[140px] text-[14px]">
                      {o.customerName}
                      <span className="block text-[12px] text-[#8B7D74]">{new Date(o.placedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} · {o.paymentMethod}</span>
                    </span>
                    <StatusBadge tone={m.tone}>{m.label}</StatusBadge>
                    <span className="w-24 text-right font-medium tabular-nums">{formatINR(o.total)}</span>
                    <ChevronDown className={cx('w-4 h-4 text-[#8B7D74] transition-transform', isOpen && 'rotate-180')} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 grid md:grid-cols-[1fr_260px] gap-5 bg-[#FBF6EE]/60">
                      <div className="space-y-2.5 pt-3">
                        {o.items.map((it, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <Thumb src={it.image} alt={it.name} size={44} />
                            <div className="flex-1 min-w-0">
                              <p className="text-[13.5px] font-medium truncate">{it.name}</p>
                              <p className="text-[12px] text-[#8B7D74] truncate">{it.variantLabel}</p>
                            </div>
                            <span className="text-[13px] tabular-nums">
                              {it.qty} × {formatINR(it.unitPrice)}
                            </span>
                          </div>
                        ))}
                        <div className="pt-2 text-[13px] text-[#6B5E55]">
                          <p className="font-semibold text-[#2A1B17]">Ship to</p>
                          <p>
                            {o.shippingAddress.line1}
                            {o.shippingAddress.line2 ? `, ${o.shippingAddress.line2}` : ''}, {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.pincode}
                          </p>
                          <p>
                            {o.shippingAddress.phone || o.customerPhone} · {o.customerEmail}
                          </p>
                        </div>
                      </div>
                      <div className="pt-3 space-y-2">
                        <label htmlFor={`st-${o.id}`} className="block text-[13px] font-semibold">
                          Order status
                        </label>
                        <select id={`st-${o.id}`} className={inputCls} value={o.status} onChange={(e) => setOrderStatus(o, e.target.value as OrderStatus)}>
                          {STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                        <p className="text-[12px] text-[#8B7D74]">
                          Payment: {o.paymentStatus === 'paid' ? 'Paid' : o.paymentMethod === 'Cash on delivery' ? 'Cash on delivery' : 'Pending'}
                        </p>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
