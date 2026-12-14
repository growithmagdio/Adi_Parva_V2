'use client';

import * as React from 'react';
import { CollectionCatalog } from '@/components/storefront/collection-catalog';
import { Product } from '@/lib/data/types';

const BANGLE_CATEGORY_ORDER = [
  'Temple Jewellery',
  'Kundan',
  'Polki',
  'Jadau',
  'Meenakari',
  'Antique Gold',
  'Bridal Bangles',
  'Pearl Bangles',
  'Kadas',
] as const;

const getBangleCategory = (p: Product) => p.bangleCategory;

export default function BanglesCollectionPage() {
  return (
    <CollectionCatalog
      collectionSlug="bangles"
      basePath="/collections/bangles"
      breadcrumbLabel="BANGLES"
      headingLead="The"
      headingAccent="Bangles Collection"
      pageTitle="The Bangles Collection | ADI PARVA"
      description="Discover exquisite handcrafted temple bangles, antique gold kadas and timeless traditional designs, celebrating the beauty of Indian craftsmanship."
      allCategoryLabel="All Bangles"
      categoryOrder={BANGLE_CATEGORY_ORDER}
      getProductCategory={getBangleCategory}
      emptyText="No bangles match your selected filters."
      includeBestSellingSort
    />
  );
}
