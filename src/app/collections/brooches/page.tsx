'use client';

import * as React from 'react';
import { CollectionCatalog } from '@/components/storefront/collection-catalog';
import { Product } from '@/lib/data/types';

const BROOCH_CATEGORY_ORDER = ['Floral', 'Animal & Bird', 'Vintage Cameo', 'Statement'] as const;

const getBroochCategory = (p: Product) => p.broochCategory;

export default function BroochesCollectionPage() {
  return (
    <CollectionCatalog
      collectionSlug="brooches"
      basePath="/collections/brooches"
      breadcrumbLabel="BROOCHES"
      headingLead="The"
      headingAccent="Brooches Collection"
      pageTitle="The Brooches Collection | ADI PARVA"
      description="Crystal swans, cameos, peacock feathers and blossoms: brooches to pin on a saree pallu, a shawl or a lapel."
      allCategoryLabel="All Brooches"
      categoryOrder={BROOCH_CATEGORY_ORDER}
      getProductCategory={getBroochCategory}
      emptyText="No brooches match your selected filters."
      includeBestSellingSort
    />
  );
}
