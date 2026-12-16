'use client';

import * as React from 'react';
import { Download, Upload, Trash2, Database, KeyRound } from 'lucide-react';
import { backend, BACKEND_KIND } from '@/lib/admin/backend';
import { getInitialSeedData, reloadStoreData, saveStoreDataStrict } from '@/lib/data/store';
import type { Product } from '@/lib/data/types';
import { useAdmin } from '@/components/admin/admin-provider';
import { Button, Card, Field, PageHeader, StatusBadge, inputCls } from '@/components/admin/ui';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

/** Seed products have ids like "prod-<slug>"; products added in the portal use "prod-<timestamp>". */
const isSample = (p: Product) => !/^prod-\d{10,}$/.test(p.id);

export default function SettingsPage() {
  const { notify, session } = useAdmin();
  const [cur, setCur] = React.useState('');
  const [next, setNext] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [askRemove, setAskRemove] = React.useState(false);
  const [sampleCount, setSampleCount] = React.useState(0);
  const fileRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    backend.listProducts().then((l) => setSampleCount(l.filter(isSample).length));
  }, []);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== confirm) return notify('The new passwords do not match.', 'error');
    setBusy(true);
    try {
      await backend.changePassword(cur, next);
      setCur('');
      setNext('');
      setConfirm('');
      notify('Password changed.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not change the password.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const exportBackup = async () => {
    const products = await backend.listProducts();
    const stockMovements = await backend.listStockMovements();
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), products, stockMovements }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `adi-parva-products-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importBackup = async (file: File) => {
    try {
      const json = JSON.parse(await file.text()) as { products?: Product[] };
      if (!Array.isArray(json.products)) throw new Error('This file is not an Adi Parva product backup.');
      for (const p of json.products) await backend.saveProduct(p);
      notify(`${json.products.length} products imported.`);
      setSampleCount((await backend.listProducts()).filter(isSample).length);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Import failed.', 'error');
    }
  };

  const [importing, setImporting] = React.useState(false);
  const importSamples = async () => {
    setImporting(true);
    try {
      const samples = getInitialSeedData().products;
      for (const p of samples) await backend.saveProduct(p);
      setSampleCount(samples.length);
      notify(`${samples.length} sample products copied into the database. You can now edit, hide or delete them.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not copy the sample products.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const removeSamples = async () => {
    setAskRemove(false);
    try {
      const list = await backend.listProducts();
      const samples = list.filter(isSample);
      if (BACKEND_KIND === 'local') {
        const data = reloadStoreData();
        saveStoreDataStrict({ ...data, products: data.products.filter((p) => !isSample(p)), orders: [], stockMovements: [] });
      } else {
        for (const p of samples) await backend.deleteProduct(p.id);
      }
      setSampleCount(0);
      notify(`${samples.length} sample products removed. The shop now shows only products you added.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not remove sample products.', 'error');
    }
  };

  return (
    <>
      <PageHeader title="Settings" />

      <div className="grid lg:grid-cols-2 gap-5 sm:gap-6 items-start">
        <Card className="p-5 sm:p-6 space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-[20px] text-[#3D0006]">
            <KeyRound className="w-5 h-5 text-[#8A5508]" /> Account
          </h2>
          <p className="text-[13.5px] text-[#6B5E55]">
            Signed in as <strong>{session?.email}</strong>
          </p>
          <form onSubmit={changePassword} className="space-y-4">
            <Field label="Current password" htmlFor="cur">
              <input id="cur" type="password" autoComplete="current-password" className={inputCls} value={cur} onChange={(e) => setCur(e.target.value)} />
            </Field>
            <Field label="New password" htmlFor="new" hint="At least 8 characters.">
              <input id="new" type="password" autoComplete="new-password" className={inputCls} value={next} onChange={(e) => setNext(e.target.value)} />
            </Field>
            <Field label="Repeat new password" htmlFor="conf">
              <input id="conf" type="password" autoComplete="new-password" className={inputCls} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </Field>
            <Button type="submit" disabled={busy || !cur || next.length < 8}>
              Change password
            </Button>
          </form>
        </Card>

        <div className="space-y-5 sm:space-y-6">
          <Card className="p-5 sm:p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-serif text-[20px] text-[#3D0006]">
              <Database className="w-5 h-5 text-[#8A5508]" /> Where data is saved
            </h2>
            {BACKEND_KIND === 'firebase' ? (
              <>
                <StatusBadge tone="ok">Connected to Firebase</StatusBadge>
                <p className="text-[13.5px] text-[#6B5E55]">
                  Products and stock are saved in the Firebase database and photos on Cloudinary, so every change shows on the website for all customers.
                </p>
              </>
            ) : (
              <>
                <StatusBadge tone="warn">Demo mode · this browser only</StatusBadge>
                <p className="text-[13.5px] text-[#6B5E55]">
                  Everything you add is kept in this browser so you can try the portal. Customers will not see it until the Firebase database is connected.
                  Use &ldquo;Download backup&rdquo; to keep a copy you can import later.
                </p>
              </>
            )}
          </Card>

          <Card className="p-5 sm:p-6 space-y-4">
            <h2 className="font-serif text-[20px] text-[#3D0006]">Backup &amp; sample data</h2>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={exportBackup}>
                <Download className="w-4 h-4" /> Download backup
              </Button>
              <Button variant="secondary" onClick={() => fileRef.current?.click()}>
                <Upload className="w-4 h-4" /> Import backup
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importBackup(f);
                  e.target.value = '';
                }}
              />
            </div>
            {BACKEND_KIND === 'firebase' && sampleCount === 0 && (
              <div className="border-t border-[#EADFCB] pt-4 space-y-2">
                <p className="text-[13.5px] text-[#6B5E55]">
                  Until you add your first product, the website shows the built-in sample catalogue. To edit those samples here, copy them into the database first.
                </p>
                <Button variant="secondary" onClick={importSamples} disabled={importing}>
                  <Upload className="w-4 h-4" /> {importing ? 'Copying…' : 'Copy sample products into the database'}
                </Button>
              </div>
            )}
            <div className="border-t border-[#EADFCB] pt-4 space-y-2">
              <p className="text-[13.5px] text-[#6B5E55]">
                <strong>{sampleCount}</strong> sample products are in your list. Remove them once your own products are in, so the shop shows only real stock.
              </p>
              <Button variant="danger" onClick={() => setAskRemove(true)} disabled={sampleCount === 0}>
                <Trash2 className="w-4 h-4" /> Remove sample products
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={askRemove}
        title="Remove all sample products?"
        body={`${sampleCount} sample products${BACKEND_KIND === 'local' ? ', sample orders and stock history' : ''} will be deleted. Products you added yourself are kept.`}
        confirmLabel="Remove samples"
        onCancel={() => setAskRemove(false)}
        onConfirm={removeSamples}
      />
    </>
  );
}
