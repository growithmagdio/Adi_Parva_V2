'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Gem, PlusCircle, Boxes, ShoppingBag, Settings, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { LogoLockup } from '@/components/brand/logo-lockup';
import { AdminProvider, useAdmin } from './admin-provider';
import { BACKEND_KIND } from '@/lib/admin/backend';
import { Spinner, cx } from './ui';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Gem },
  { href: '/admin/products/new', label: 'Add product', icon: PlusCircle, exact: true },
  { href: '/admin/stock', label: 'Stock', icon: Boxes },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

function isActive(path: string, href: string, exact?: boolean) {
  if (exact) return path === href;
  if (href === '/admin/products') return path === href || path.startsWith('/admin/products/edit');
  return path === href || path.startsWith(href + '/');
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { session, signOut } = useAdmin();
  const router = useRouter();
  return (
    <div className="flex h-full flex-col bg-[#3D0006] text-[#F5E6CF]">
      <div className="px-5 pt-6 pb-5 border-b border-white/10">
        <LogoLockup variant="dark" size="sm" />
        <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#D9A85A]">Store admin</p>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(path, href, exact);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cx(
                'flex items-center gap-3 rounded-lg px-3.5 h-11 text-[14px] font-medium transition-colors',
                active ? 'bg-[#A96B0B] text-white' : 'text-[#F5E6CF]/80 hover:bg-white/8 hover:text-white'
              )}
            >
              <Icon className="w-[18px] h-[18px]" />
              {label}
            </Link>
          );
        })}
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="mt-3 flex items-center gap-3 rounded-lg px-3.5 h-11 text-[14px] font-medium text-[#F5E6CF]/80 hover:bg-white/8 hover:text-white"
        >
          <ExternalLink className="w-[18px] h-[18px]" />
          View website
        </a>
      </nav>
      <div className="border-t border-white/10 p-4">
        <p className="text-[13px] font-semibold text-white truncate">{session?.name}</p>
        <p className="text-[12px] text-[#F5E6CF]/60 truncate">{session?.email}</p>
        <button
          onClick={async () => {
            await signOut();
            router.replace('/admin/login');
          }}
          className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 h-9 text-[13px] text-[#F5E6CF]/80 hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { session, loading } = useAdmin();
  const [open, setOpen] = React.useState(false);
  const isLogin = path === '/admin/login';

  React.useEffect(() => {
    if (!loading && !session && !isLogin) router.replace(`/admin/login?next=${encodeURIComponent(path)}`);
  }, [loading, session, isLogin, path, router]);

  React.useEffect(() => setOpen(false), [path]);

  if (isLogin) return <>{children}</>;

  if (loading || !session) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#FBF6EE]">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#2A1B17] font-sans">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[248px] z-30">
        <Sidebar />
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[264px] shadow-2xl">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute top-4 left-[276px] text-white">
            <X className="w-6 h-6" />
          </button>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="lg:hidden sticky top-0 z-40 flex items-center gap-3 h-14 px-4 bg-[#3D0006] text-white">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="p-1 -ml-1">
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-serif text-[17px] tracking-wide">Adi Parva Admin</span>
        </header>

        {BACKEND_KIND === 'local' && (
          <div className="bg-[#FBEFD6] border-b border-[#E7CF9B] px-4 sm:px-8 py-2.5 text-[12.5px] text-[#6B4A05]">
            <strong>Demo mode:</strong> changes are saved in this browser only and are not visible to customers on other devices yet.
            Real products go in once the Firebase database is connected.
          </div>
        )}

        <main className="px-4 sm:px-8 py-6 sm:py-8 max-w-[1280px] mx-auto space-y-6">{children}</main>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <Gate>{children}</Gate>
    </AdminProvider>
  );
}
