'use client';

import { PageHeader } from '@/components/admin/ui';
import { ProductEditor } from '@/components/admin/product-editor';

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Add product" subtitle="Fill in the photos, price and stock. Fields marked * are required." />
      <ProductEditor />
    </>
  );
}
