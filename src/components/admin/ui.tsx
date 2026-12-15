'use client';

import * as React from 'react';
import Link from 'next/link';

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-[28px] sm:text-[32px] leading-tight text-[#3D0006]">{title}</h1>
        {subtitle && <p className="mt-1 text-[14px] text-[#6B5E55]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cx('bg-white border border-[#EADFCB] rounded-xl', className)}>{children}</div>;
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; href?: string; size?: 'sm' | 'md' };

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A96B0B] cursor-pointer';
const btnVariants = {
  primary: 'bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006]',
  secondary: 'bg-white text-[#2A1B17] border border-[#E0D2BC] hover:border-[#A96B0B] hover:bg-[#FBF6EE]',
  ghost: 'text-[#5D010A] hover:bg-[#F5ECDD]',
  danger: 'bg-white text-[#B3261E] border border-[#B3261E]/30 hover:bg-[#FBE9E7]',
};
const btnSizes = { sm: 'h-9 px-3 text-[13px]', md: 'h-11 px-5 text-[14px]' };

export function Button({ variant = 'primary', size = 'md', href, className, children, ...rest }: BtnProps) {
  const cls = cx(btnBase, btnVariants[variant], btnSizes[size], className);
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[13px] font-semibold text-[#2A1B17]">
        {label}
        {required && <span className="text-[#B3261E]"> *</span>}
      </label>
      {children}
      {error ? <p className="text-[12.5px] text-[#B3261E]">{error}</p> : hint ? <p className="text-[12.5px] text-[#8B7D74]">{hint}</p> : null}
    </div>
  );
}

export const inputCls =
  'w-full h-11 rounded-lg border border-[#E0D2BC] bg-white px-3.5 text-[14.5px] text-[#2A1B17] placeholder:text-[#B4A79C] focus:outline-none focus:border-[#A96B0B] focus:ring-2 focus:ring-[#A96B0B]/20';
export const textareaCls = inputCls.replace('h-11', 'min-h-[96px] py-2.5');

export function StatusBadge({ tone, children }: { tone: 'ok' | 'warn' | 'risk' | 'info' | 'muted'; children: React.ReactNode }) {
  const tones = {
    ok: 'bg-[#E4F2EA] text-[#167A52]',
    warn: 'bg-[#FBEFD6] text-[#8A5A05]',
    risk: 'bg-[#FBE9E7] text-[#B3261E]',
    info: 'bg-[#E4EBFB] text-[#2B5FD9]',
    muted: 'bg-[#F1ECE4] text-[#6B5E55]',
  };
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap', tones[tone])}>{children}</span>;
}

export function stockTone(stock: number, threshold = 3): 'ok' | 'warn' | 'risk' {
  if (stock <= 0) return 'risk';
  if (stock <= threshold) return 'warn';
  return 'ok';
}

export function stockLabel(stock: number, threshold = 3): string {
  if (stock <= 0) return 'Out of stock';
  if (stock <= threshold) return `Low · ${stock}`;
  return `${stock} in stock`;
}

export function Spinner({ className }: { className?: string }) {
  return <span className={cx('inline-block w-5 h-5 rounded-full border-2 border-[#A96B0B]/30 border-t-[#A96B0B] animate-spin', className)} aria-hidden />;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="py-14 px-6 text-center">
      <p className="font-serif text-[20px] text-[#3D0006]">{title}</p>
      <p className="mt-1.5 text-[14px] text-[#6B5E55] max-w-md mx-auto">{body}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
