'use client';

import * as React from 'react';
import { CollectionCatalog } from '@/components/storefront/collection-catalog';
import { Product } from '@/lib/data/types';

const NECKLACE_CATEGORY_ORDER = [
  'Temple Jewellery',
  'Kundan',
  'Polki',
  'Jadau',
  'Meenakari',
  'Antique Gold',
  'Bridal Necklaces',
] as const;

const getNecklaceCategory = (p: Product) => p.necklaceCategory;

export default function NecklacesCollectionPage() {
  return (
    <CollectionCatalog
      collectionSlug="necklaces"
      basePath="/collections/necklaces"
      breadcrumbLabel="NECKLACES"
      headingLead="The"
      headingAccent="Necklace Collection"
      pageTitle="The Necklace Collection | ADI PARVA"
      description="Discover gold-plated temple, antique, Kundan and Polki-style necklaces, celebrating timeless Indian design."
      allCategoryLabel="All Necklaces"
      categoryOrder={NECKLACE_CATEGORY_ORDER}
      getProductCategory={getNecklaceCategory}
      emptyText="No necklaces match your selected filters."
    />
  );
}
