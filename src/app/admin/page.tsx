'use client';

import * as React from 'react';
import Link from 'next/link';
import { Gem, PlusCircle, AlertTriangle, PackageX, IndianRupee, ShoppingBag, ArrowRight } from 'lucide-react';
import { backend } from '@/lib/admin/backend';
import { useAdminData, useProducts } from '@/components/admin/use-admin-data';
import { Button, Card, PageHeader, StatusBadge, Spinner, stockLabel, stockTone } from '@/components/admin/ui';
import { formatINR, sectionOf } from '@/lib/admin/catalog';
import { Thumb } from '@/components/admin/thumb';

export default function AdminDashboard() {
  const { data: products, loading } = useProducts();
  const { data: orders } = useAdminData(() => backend.listOrders(), []);

  const live = products.filter((p) => p.status === 'live');
  const out = live.filter((p) => p.totalStock <= 0);
  const low = live.filter((p) => p.totalStock > 0 && p.totalStock <= (p.lowStockThreshold ?? 3));
  const units = live.reduce((s, p) => s + (p.totalStock || 0), 0);
  const stockValue = live.reduce((s, p) => s + (p.totalStock || 0) * p.price, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed');
  const recent = [...products].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 5);

  const stats = [
    { label: 'Products on website', value: String(live.length), icon: Gem, href: '/admin/products?status=live' },
    { label: 'Pieces in stock', value: units.toLocaleString('en-IN'), icon: IndianRupee, sub: `${formatINR(stockValue)} at selling price`, href: '/admin/stock' },
    { label: 'Low stock', value: String(low.length), icon: AlertTriangle, tone: low.length ? 'warn' : undefined, href: '/admin/stock?filter=low' },
    { label: 'Out of stock', value: String(out.length), icon: PackageX, tone: out.length ? 'risk' : undefined, href: '/admin/stock?filter=out' },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Here is how your store looks today."
        actions={
          <Button href="/admin/products/new">
            <PlusCircle className="w-4 h-4" /> Add product
          </Button>
        }
      />

      {loading ? (
        <div className="py-20 grid place-items-center">
          <Spinner className="w-7 h-7" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {stats.map(({ label, value, icon: Icon, tone, sub, href }) => (
              <Link key={label} href={href} className="group">
                <Card className="p-4 sm:p-5 h-full transition-shadow group-hover:shadow-md">
                  <div
                    className={`w-10 h-10 rounded-lg grid place-items-center ${
                      tone === 'risk' ? 'bg-[#FBE9E7] text-[#B3261E]' : tone === 'warn' ? 'bg-[#FBEFD6] text-[#8A5A05]' : 'bg-[#F5ECDD] text-[#8A5508]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="mt-4 text-[12.5px] font-medium text-[#6B5E55]">{label}</p>
                  <p className="font-serif text-[30px] leading-tight text-[#2A1B17]">{value}</p>
                  {sub && <p className="text-[12px] text-[#8B7D74]">{sub}</p>}
                </Card>
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#EADFCB]">
                <h2 className="font-serif text-[20px] text-[#3D0006]">Recently added</h2>
                <Link href="/admin/products" className="text-[13px] font-medium text-[#8A5508] hover:underline flex items-center gap-1">
                  All products <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <ul className="divide-y divide-[#F1E8DA]">
                {recent.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/edit?id=${encodeURIComponent(p.id)}`} className="flex items-center gap-3.5 px-5 py-3 hover:bg-[#FBF6EE]">
                      <Thumb src={p.images[0]} alt={p.name} size={48} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-medium text-[#2A1B17] truncate">{p.name}</p>
                        <p className="text-[12.5px] text-[#8B7D74]">{sectionOf(p.collection)?.label || 'Uncategorised'}</p>
                      </div>
                      <span className="hidden sm:block text-[14px] font-medium tabular-nums">{formatINR(p.price)}</span>
                      <StatusBadge tone={stockTone(p.totalStock, p.lowStockThreshold)}>{stockLabel(p.totalStock, p.lowStockThreshold)}</StatusBadge>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="space-y-4 sm:space-y-6">
              <Card className="p-5">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#8A5508]" />
                  <h2 className="font-serif text-[20px] text-[#3D0006]">Orders to pack</h2>
                </div>
                <p className="mt-2 font-serif text-[34px] text-[#2A1B17]">{pendingOrders.length}</p>
                <p className="text-[13px] text-[#6B5E55]">New or confirmed orders waiting to ship.</p>
                <Button href="/admin/orders" variant="secondary" size="sm" className="mt-4">
                  Open orders
                </Button>
              </Card>

              <Card className="p-5">
                <h2 className="font-serif text-[20px] text-[#3D0006]">Needs restocking</h2>
                {[...out, ...low].length === 0 ? (
                  <p className="mt-2 text-[13.5px] text-[#6B5E55]">Every live product has healthy stock.</p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {[...out, ...low].slice(0, 6).map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3">
                        <span className="text-[13.5px] truncate">{p.name}</span>
                        <StatusBadge tone={stockTone(p.totalStock, p.lowStockThreshold)}>{stockLabel(p.totalStock, p.lowStockThreshold)}</StatusBadge>
                      </li>
                    ))}
                  </ul>
                )}
                <Button href="/admin/stock" variant="secondary" size="sm" className="mt-4">
                  Update stock
                </Button>
              </Card>
            </div>
          </div>
        </>
      )}
    </>
  );
}
