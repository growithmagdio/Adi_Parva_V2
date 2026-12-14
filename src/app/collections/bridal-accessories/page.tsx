'use client';

import * as React from 'react';
import { CollectionCatalog } from '@/components/storefront/collection-catalog';
import { Product } from '@/lib/data/types';

const BRIDAL_ACCESSORY_CATEGORY_ORDER = [
  'Maang Tikka',
  'Nethi Chutti',
  'Matha Patti',
  'Passa',
  'Jhumar',
  'Nath',
  'Mookuthi',
  'Hair Accessories',
  'Armlets',
  'Waist Belts',
  'Bridal Sets',
] as const;

const getBridalAccessoryCategory = (p: Product) => p.bridalAccessoryCategory;

export default function BridalAccessoriesCollectionPage() {
  return (
    <CollectionCatalog
      collectionSlug="bridal-accessories"
      basePath="/collections/bridal-accessories"
      breadcrumbLabel="BRIDAL ACCESSORIES"
      headingLead="The"
      headingAccent="Bridal Accessories Collection"
      pageTitle="The Bridal Accessories Collection | ADI PARVA"
      description="Discover exquisite handcrafted bridal jewellery and traditional accessories, celebrating the beauty of Indian weddings and timeless craftsmanship."
      allCategoryLabel="All Bridal Accessories"
      categoryOrder={BRIDAL_ACCESSORY_CATEGORY_ORDER}
      getProductCategory={getBridalAccessoryCategory}
      emptyText="No bridal accessories match your selected filters."
      includeBestSellingSort
    />
  );
}
