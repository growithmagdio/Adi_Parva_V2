'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Save, ExternalLink, Plus, Check } from 'lucide-react';
import type { Product, ProductVariant } from '@/lib/data/types';
import { backend } from '@/lib/admin/backend';
import { COLOURS, FINISHES, SECTIONS, TAGS, categoryIdFor, formatINR, newProductCode, sectionOf, slugify, styleOf, type SectionSlug } from '@/lib/admin/catalog';
import { useAdmin } from './admin-provider';
import { PhotoManager } from './photo-manager';
import { Button, Card, Field, Spinner, inputCls, textareaCls, cx } from './ui';

interface FormState {
  name: string;
  section: SectionSlug | '';
  style: string;
  tag: string;
  price: string;
  compareAt: string;
  finish: string;
  size: string;
  colours: string[];
  stones: string;
  shortDescription: string;
  story: string;
  stock: string;
  lowStock: string;
  live: boolean;
  images: string[];
}

type Errors = Partial<Record<keyof FormState, string>>;

function toForm(p?: Product): FormState {
  const v = p?.variants?.[0];
  return {
    name: p?.name || '',
    section: (p?.collection as SectionSlug) || '',
    style: p ? styleOf(p) : '',
    tag: p?.collectionTag || '',
    price: p?.price ? String(p.price) : '',
    compareAt: p?.compareAtPrice ? String(p.compareAtPrice) : '',
    finish: p?.materialFinish || v?.metal || '',
    size: v?.sizeLabel || '',
    colours: p?.colours || [],
    stones: p?.specs?.find((s) => /stone|gem|bead|pearl/i.test(s.label))?.value || '',
    shortDescription: p?.shortDescription || '',
    story: p?.story || '',
    stock: p ? String(v ? v.stock : p.totalStock) : '',
    lowStock: String(p?.lowStockThreshold ?? 3),
    live: p ? p.status === 'live' : true,
    images: p?.images?.filter(Boolean) || [],
  };
}

function validate(f: FormState, multiVariant: boolean): Errors {
  const e: Errors = {};
  const price = Number(f.price);
  if (!f.name.trim()) e.name = 'Enter the product name.';
  if (!f.section) e.section = 'Choose where this product appears.';
  if (!f.style) e.style = 'Choose a style.';
  if (!f.price || !Number.isFinite(price) || price <= 0) e.price = 'Enter the selling price in rupees.';
  if (f.compareAt && (!Number.isFinite(Number(f.compareAt)) || Number(f.compareAt) <= price)) e.compareAt = 'MRP must be higher than the selling price, or leave it empty.';
  if (!f.finish.trim()) e.finish = 'Choose the finish.';
  if (!f.shortDescription.trim()) e.shortDescription = 'Write one or two lines about the piece.';
  if (!multiVariant && (f.stock === '' || !Number.isInteger(Number(f.stock)) || Number(f.stock) < 0)) e.stock = 'Enter how many pieces you have (0 or more).';
  if (f.images.length === 0) e.images = 'Add at least one photo.';
  return e;
}

export function ProductEditor({ product }: { product?: Product }) {
  const router = useRouter();
  const { notify } = useAdmin();
  const isNew = !product;
  const [id] = React.useState(() => product?.id || `prod-${Date.now()}`);
  const [code] = React.useState(() => product?.code || newProductCode());
  const [form, setForm] = React.useState<FormState>(() => toForm(product));
  const [errors, setErrors] = React.useState<Errors>({});
  const [saving, setSaving] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const [customColour, setCustomColour] = React.useState('');
  const multiVariant = (product?.variants?.length || 0) > 1;
  const sec = sectionOf(form.section);

  React.useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleColour = (c: string) => set('colours', form.colours.includes(c) ? form.colours.filter((x) => x !== c) : [...form.colours, c]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form, multiVariant);
    setErrors(errs);
    if (Object.keys(errs).length) {
      notify('Please fix the highlighted fields.', 'error');
      document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    try {
      const all = await backend.listProducts();
      let slug = product?.slug || slugify(form.name);
      if (!product) {
        const base = slug || 'piece';
        let n = 2;
        while (all.some((p) => p.slug === slug)) slug = `${base}-${n++}`;
      }
      const section = sectionOf(form.section)!;
      const finish = form.finish.trim();
      const size = form.size.trim();
      const label = [finish, size].filter(Boolean).join(', ');

      let variants: ProductVariant[];
      if (multiVariant && product) {
        variants = product.variants.map((v) => ({ ...v, metal: finish }));
      } else {
        const old = product?.variants?.[0];
        variants = [
          {
            id: old?.id || `var-${id}`,
            label,
            metal: finish,
            sizeLabel: size || undefined,
            priceDelta: 0,
            stock: Number(form.stock),
            sku: old?.sku || code,
          },
        ];
      }

      const specs = [
        { label: 'Material & Finish', value: finish },
        ...(form.stones.trim() ? [{ label: 'Stones', value: form.stones.trim() }] : []),
        ...(size ? [{ label: 'Size', value: size }] : []),
        ...(product?.specs || []).filter((s) => !/^(material|finish|metal|stones?|gems?|beads?|pearls?|size|weight|total weight)/i.test(s.label)),
      ];

      const next: Product = {
        ...(product || {
          rating: 0,
          reviewCount: 0,
          craftTime: 'Ready to ship',
          artisanCluster: 'Tamil Nadu',
          certification: ['Quality checked'],
          careNotes: ['Keep away from water, perfume and sweat.', 'Wipe with a soft dry cloth and store in the box provided.'],
          createdAt: new Date().toISOString(),
        }),
        id,
        code,
        slug,
        name: form.name.trim(),
        collection: section.slug,
        necklaceCategory: undefined,
        earringCategory: undefined,
        bangleCategory: undefined,
        bridalAccessoryCategory: undefined,
        broochCategory: undefined,
        [section.styleField]: form.style,
        categoryId: categoryIdFor(section.slug, form.style),
        collectionTag: (form.tag || undefined) as Product['collectionTag'],
        price: Math.round(Number(form.price)),
        compareAtPrice: form.compareAt ? Math.round(Number(form.compareAt)) : undefined,
        materialFinish: finish,
        plating: finish,
        baseMetal: 'Brass alloy',
        colours: form.colours,
        shortDescription: form.shortDescription.trim(),
        story: form.story.trim() || form.shortDescription.trim(),
        images: form.images,
        variants,
        specs,
        weightGrams: undefined,
        totalStock: variants.reduce((s, v) => s + (v.stock || 0), 0),
        lowStockThreshold: Math.max(0, Number(form.lowStock) || 0),
        status: form.live ? 'live' : 'draft',
      } as Product;

      await backend.saveProduct(next);
      setDirty(false);
      notify(isNew ? `"${next.name}" added${next.status === 'live' ? ' to the website' : ' as a hidden draft'}.` : 'Changes saved.');
      if (isNew) router.replace(`/admin/products/edit?id=${encodeURIComponent(next.id)}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save the product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const discount = form.compareAt && Number(form.compareAt) > Number(form.price) && Number(form.price) > 0 ? Math.round((1 - Number(form.price) / Number(form.compareAt)) * 100) : 0;

  return (
    <form onSubmit={save} noValidate className="pb-24">
      <div className="grid lg:grid-cols-[1fr_340px] gap-5 sm:gap-6 items-start">
        <div className="space-y-5 sm:space-y-6 min-w-0">
          <Card className="p-5 sm:p-6 space-y-5">
            <SectionTitle n={1} title="Photos" />
            <div data-invalid={!!errors.images}>
              <PhotoManager
                productId={id}
                images={form.images}
                onChange={(imgs) => set('images', imgs)}
                onError={(m) => notify(m, 'error')}
                error={errors.images}
              />
            </div>
          </Card>

          <Card className="p-5 sm:p-6 space-y-5">
            <SectionTitle n={2} title="Basic details" />
            <div data-invalid={!!errors.name}>
              <Field label="Product name" required htmlFor="name" error={errors.name} hint="For example: Lakshmi Coin Temple Necklace">
                <input id="name" className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={90} />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div data-invalid={!!errors.section}>
                <Field label="Section" required htmlFor="section" error={errors.section} hint="Where it appears in the shop menu.">
                  <select
                    id="section"
                    className={inputCls}
                    value={form.section}
                    onChange={(e) => {
                      set('section', e.target.value as SectionSlug);
                      setForm((f) => ({ ...f, section: e.target.value as SectionSlug, style: '' }));
                    }}
                  >
                    <option value="">Choose…</option>
                    {SECTIONS.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div data-invalid={!!errors.style}>
                <Field label="Style" required htmlFor="style" error={errors.style} hint="Used for the filters on the shop page.">
                  <select id="style" className={inputCls} value={form.style} onChange={(e) => set('style', e.target.value)} disabled={!sec}>
                    <option value="">{sec ? 'Choose…' : 'Choose a section first'}</option>
                    {sec?.styles.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
            <div data-invalid={!!errors.shortDescription}>
              <Field label="Description" required htmlFor="short" error={errors.shortDescription} hint={`${form.shortDescription.length}/200 · shown next to the price. The finish and size are added under it automatically.`}>
                <textarea id="short" className={textareaCls} value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} maxLength={200} rows={3} />
              </Field>
            </div>
            <Field label="More about this piece" htmlFor="story" hint="Optional. Shown in the 'About this piece' tab: design, occasion, how to style it.">
              <textarea id="story" className={textareaCls} value={form.story} onChange={(e) => set('story', e.target.value)} rows={4} />
            </Field>
          </Card>

          <Card className="p-5 sm:p-6 space-y-5">
            <SectionTitle n={3} title="Finish, size & colours" />
            <div className="grid sm:grid-cols-2 gap-4">
              <div data-invalid={!!errors.finish}>
                <Field label="Finish / plating" required htmlFor="finish" error={errors.finish}>
                  <input id="finish" list="finish-options" className={inputCls} value={form.finish} onChange={(e) => set('finish', e.target.value)} placeholder="e.g. Antique Gold Plated" />
                  <datalist id="finish-options">
                    {FINISHES.map((f) => (
                      <option key={f} value={f} />
                    ))}
                  </datalist>
                </Field>
              </div>
              <Field label="Size" htmlFor="size" hint={sec?.sizeHint || 'Optional'}>
                <input id="size" className={inputCls} value={form.size} onChange={(e) => set('size', e.target.value)} disabled={multiVariant} />
              </Field>
            </div>
            <Field label="Stones" htmlFor="stones" hint="Optional. e.g. Kemp stones & faux pearls, AD stones, Kundan">
              <input id="stones" className={inputCls} value={form.stones} onChange={(e) => set('stones', e.target.value)} />
            </Field>
            <div className="space-y-2">
              <p className="text-[13px] font-semibold text-[#2A1B17]">Colours available</p>
              <div className="flex flex-wrap gap-2">
                {[...COLOURS, ...form.colours.filter((c) => !COLOURS.includes(c))].map((c) => {
                  const on = form.colours.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleColour(c)}
                      className={cx(
                        'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border text-[13px] transition-colors cursor-pointer',
                        on ? 'bg-[#5D010A] border-[#5D010A] text-white' : 'bg-white border-[#E0D2BC] text-[#2A1B17] hover:border-[#A96B0B]'
                      )}
                    >
                      {on && <Check className="w-3.5 h-3.5" />}
                      {c}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-sm">
                <input
                  className={inputCls + ' h-9 text-[13px]'}
                  placeholder="Add another colour"
                  value={customColour}
                  onChange={(e) => setCustomColour(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const c = customColour.trim();
                      if (c && !form.colours.includes(c)) set('colours', [...form.colours, c]);
                      setCustomColour('');
                    }
                  }}
                  aria-label="Add another colour"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const c = customColour.trim();
                    if (c && !form.colours.includes(c)) set('colours', [...form.colours, c]);
                    setCustomColour('');
                  }}
                >
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
              <p className="text-[12.5px] text-[#8B7D74]">Customers pick one of these on the product page. Select every colour you sell this design in.</p>
            </div>
          </Card>
        </div>

        <div className="space-y-5 sm:space-y-6 lg:sticky lg:top-6">
          <Card className="p-5 space-y-4">
            <SectionTitle n={4} title="Price" />
            <div data-invalid={!!errors.price}>
              <Field label="Selling price (₹)" required htmlFor="price" error={errors.price}>
                <input id="price" inputMode="numeric" className={inputCls} value={form.price} onChange={(e) => set('price', e.target.value.replace(/[^\d]/g, ''))} placeholder="2450" />
              </Field>
            </div>
            <div data-invalid={!!errors.compareAt}>
              <Field label="MRP before discount (₹)" htmlFor="mrp" error={errors.compareAt} hint={discount ? `Shown as ${discount}% off, with ${formatINR(Number(form.compareAt))} struck through.` : 'Optional. Fill only when the piece is on offer.'}>
                <input id="mrp" inputMode="numeric" className={inputCls} value={form.compareAt} onChange={(e) => set('compareAt', e.target.value.replace(/[^\d]/g, ''))} />
              </Field>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <SectionTitle n={5} title="Stock" />
            {multiVariant ? (
              <p className="text-[13px] text-[#6B5E55]">
                This product has {product?.variants.length} sizes ({product?.totalStock} pieces in total). Update each size on the{' '}
                <a href="/admin/stock" className="text-[#8A5508] underline">
                  Stock page
                </a>
                .
              </p>
            ) : (
              <div data-invalid={!!errors.stock}>
                <Field label="Pieces in stock" required htmlFor="stock" error={errors.stock} hint="When this reaches 0 the website shows 'Out of stock'.">
                  <input id="stock" inputMode="numeric" className={inputCls} value={form.stock} onChange={(e) => set('stock', e.target.value.replace(/[^\d]/g, ''))} placeholder="10" />
                </Field>
              </div>
            )}
            <Field label="Warn me when stock is at or below" htmlFor="low">
              <input id="low" inputMode="numeric" className={inputCls} value={form.lowStock} onChange={(e) => set('lowStock', e.target.value.replace(/[^\d]/g, ''))} />
            </Field>
          </Card>

          <Card className="p-5 space-y-4">
            <SectionTitle n={6} title="Website" />
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" className="mt-1 w-4 h-4 accent-[#5D010A]" checked={form.live} onChange={(e) => set('live', e.target.checked)} />
              <span>
                <span className="block text-[14px] font-medium">Show on the website</span>
                <span className="block text-[12.5px] text-[#8B7D74]">Untick to keep it hidden while you prepare it.</span>
              </span>
            </label>
            <Field label="Badge" htmlFor="tag">
              <select id="tag" className={inputCls} value={form.tag} onChange={(e) => set('tag', e.target.value)}>
                {TAGS.map((t) => (
                  <option key={t || 'none'} value={t}>
                    {t || 'No badge'}
                  </option>
                ))}
              </select>
            </Field>
            <p className="text-[12.5px] text-[#8B7D74]">
              Product code <span className="font-mono text-[#2A1B17]">{code}</span>
            </p>
            {!isNew && product?.slug && (
              <a href={`/piece/${product.slug}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#8A5508] hover:underline">
                <ExternalLink className="w-3.5 h-3.5" /> View on website
              </a>
            )}
          </Card>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 lg:left-[248px] z-30 border-t border-[#EADFCB] bg-white/95 backdrop-blur">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <span className="text-[13px] text-[#8B7D74] truncate">{dirty ? 'You have unsaved changes' : isNew ? 'New product' : 'All changes saved'}</span>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => router.push('/admin/products')}>
              {dirty ? 'Cancel' : 'Back'}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Spinner className="w-4 h-4 border-white/40 border-t-white" /> : <Save className="w-4 h-4" />}
              {isNew ? 'Save product' : 'Save changes'}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

function SectionTitle({ n, title }: { n: number; title: string }) {
  return (
    <h2 className="flex items-center gap-2.5 font-serif text-[19px] text-[#3D0006]">
      <span className="grid place-items-center w-6 h-6 rounded-full bg-[#F5ECDD] text-[12px] font-sans font-semibold text-[#8A5508]">{n}</span>
      {title}
    </h2>
  );
}
