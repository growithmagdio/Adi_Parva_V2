'use client';

import * as React from 'react';
import { CollectionCatalog } from '@/components/storefront/collection-catalog';
import { Product } from '@/lib/data/types';

const EARRING_CATEGORY_ORDER = [
  'Temple Jewellery',
  'Kundan',
  'Polki',
  'Jadau',
  'Meenakari',
  'Antique Gold',
  'Bridal Earrings',
  'Pearl Earrings',
  'Ear Cuffs',
] as const;

const getEarringCategory = (p: Product) => p.earringCategory;

export default function EarringsCollectionPage() {
  return (
    <CollectionCatalog
      collectionSlug="earrings"
      basePath="/collections/earrings"
      breadcrumbLabel="EARRINGS"
      headingLead="The"
      headingAccent="Earrings Collection"
      pageTitle="The Earrings Collection | ADI PARVA"
      description="Discover exquisite handcrafted temple earrings, traditional jhumkas and timeless gold designs, celebrating the beauty of Indian craftsmanship."
      allCategoryLabel="All Earrings"
      categoryOrder={EARRING_CATEGORY_ORDER}
      getProductCategory={getEarringCategory}
      emptyText="No earrings match your selected filters."
      includeBestSellingSort
    />
  );
}
