'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { LogoLockup } from '@/components/brand/logo-lockup';
import { useAdmin } from '@/components/admin/admin-provider';
import { Button, Field, inputCls, Spinner } from '@/components/admin/ui';
import { BACKEND_KIND } from '@/lib/admin/backend';

function LoginForm() {
  const { signIn, session, loading } = useAdmin();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next');
  const target = next && next.startsWith('/admin') && next !== '/admin/login' ? next : '/admin';

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!loading && session) router.replace(target);
  }, [loading, session, router, target]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) return setError('Enter your email and password.');
    setBusy(true);
    try {
      await signIn(email, password);
      router.replace(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field label="Email" htmlFor="email">
        <input id="email" type="email" autoComplete="username" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@adiparva.in" />
      </Field>
      <Field label="Password" htmlFor="password">
        <div className="relative">
          <input
            id="password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            className={inputCls + ' pr-11'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B7D74]">
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </Field>
      {error && (
        <p role="alert" className="rounded-lg bg-[#FBE9E7] px-3.5 py-2.5 text-[13px] text-[#B3261E]">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? <Spinner className="w-4 h-4 border-white/40 border-t-white" /> : <Lock className="w-4 h-4" />}
        Sign in
      </Button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#FBF6EE]">
      <div className="hidden lg:flex relative overflow-hidden bg-[#3D0006] items-end p-12">
        <div className="absolute inset-0 opacity-40 bg-[url('/images/redesign/heritage-arch.jpg')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3D0006] via-[#3D0006]/60 to-transparent" />
        <div className="relative">
          <LogoLockup variant="dark" size="lg" />
          <p className="mt-6 max-w-sm font-serif text-[26px] leading-snug text-[#FBF6EE]">Add new pieces, update prices and keep stock right, all in one place.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden mb-8 flex justify-center">
            <LogoLockup size="md" />
          </div>
          <h1 className="font-serif text-[30px] text-[#3D0006]">Admin sign in</h1>
          <p className="mt-1 mb-8 text-[14px] text-[#6B5E55]">Sign in to manage the Adi Parva store.</p>
          <React.Suspense fallback={<Spinner />}>
            <LoginForm />
          </React.Suspense>
          {BACKEND_KIND === 'local' && (
            <p className="mt-8 text-[12.5px] leading-relaxed text-[#8B7D74]">
              Demo mode. Your login details were shared with you separately; you can change the password under Settings after signing in.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
