'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { backend } from '@/lib/admin/backend';
import type { Product } from '@/lib/data/types';
import { Button, EmptyState, PageHeader, Spinner } from '@/components/admin/ui';
import { ProductEditor } from '@/components/admin/product-editor';

function EditInner() {
  const id = useSearchParams().get('id') || '';
  const [product, setProduct] = React.useState<Product | null | undefined>(undefined);

  React.useEffect(() => {
    let live = true;
    setProduct(undefined);
    backend.getProduct(id).then((p) => live && setProduct(p)).catch(() => live && setProduct(null));
    return () => {
      live = false;
    };
  }, [id]);

  if (product === undefined) {
    return (
      <div className="py-20 grid place-items-center">
        <Spinner className="w-7 h-7" />
      </div>
    );
  }
  if (!product) {
    return <EmptyState title="Product not found" body="It may have been deleted." action={<Button href="/admin/products">Back to products</Button>} />;
  }
  return (
    <>
      <PageHeader title="Edit product" subtitle={product.name} />
      <ProductEditor key={product.id} product={product} />
    </>
  );
}

export default function EditProductPage() {
  return (
    <React.Suspense fallback={<Spinner />}>
      <EditInner />
    </React.Suspense>
  );
}
