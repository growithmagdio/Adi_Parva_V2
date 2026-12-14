'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/storefront/header';
import { Footer } from '@/components/storefront/footer';
import { ProductCard } from '@/components/storefront/product-card';
import { KolamDivider } from '@/components/storefront/kolam-divider';
import { getProducts } from '@/lib/data/queries';
import { getInitialSeedData } from '@/lib/data/store';
import { Product } from '@/lib/data/types';
import { SlidersHorizontal, X } from 'lucide-react';

const PRICE_RANGES = [
  { label: 'All Prices', val: 'all' },
  { label: 'Below ₹2,000', val: 'under-2k' },
  { label: '₹2,000 – ₹5,000', val: '2k-5k' },
  { label: '₹5,000 – ₹10,000', val: '5k-10k' },
  { label: 'Above ₹10,000', val: 'above-10k' },
] as const;

const MATERIAL_FINISHES = [
  { label: 'All Finishes', val: 'all' },
  { label: '22K Antique Gold', val: '22K Antique Gold' },
  { label: 'Gold-plated Silver', val: 'Gold-plated Silver' },
  { label: 'Antique Gold Finish', val: 'Antique Gold Finish' },
] as const;

const PAGE_SIZE = 8;

function getProductMaterial(p: Product): string {
  if (p.materialFinish) return p.materialFinish;
  const finishSpec = p.specs?.find((s) => /material|finish|metal/i.test(s.label))?.value;
  return finishSpec || p.plating || p.baseMetal || '';
}

function matchesPriceRange(price: number, range: string): boolean {
  if (range === 'all') return true;
  if (range === 'under-2k') return price < 2000;
  if (range === '2k-5k') return price >= 2000 && price <= 5000;
  if (range === '5k-10k') return price > 5000 && price <= 10000;
  if (range === 'above-10k') return price > 10000;
  return true;
}

export interface CollectionCatalogProps {
  collectionSlug: 'necklaces' | 'earrings' | 'bangles' | 'bridal-accessories' | 'brooches';
  basePath: string;
  breadcrumbLabel: string;
  headingLead: string;
  headingAccent: string;
  pageTitle: string;
  description: string;
  allCategoryLabel: string;
  categoryOrder: readonly string[];
  getProductCategory: (product: Product) => string | undefined;
  emptyText: string;
  includeBestSellingSort?: boolean;
}

function CollectionCatalogInner({
  collectionSlug,
  basePath,
  breadcrumbLabel,
  headingLead,
  headingAccent,
  pageTitle,
  description,
  allCategoryLabel,
  categoryOrder,
  getProductCategory,
  emptyText,
  includeBestSellingSort = false,
}: CollectionCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [allItems, setAllItems] = React.useState<Product[]>(() => {
    const store = getInitialSeedData();
    return store.products.filter((p) => p.status === 'live' && p.collection === collectionSlug);
  });

  const [selectedCategory, setSelectedCategory] = React.useState<string>(
    () => searchParams.get('category') || 'all'
  );
  const [priceRange, setPriceRange] = React.useState<string>(
    () => searchParams.get('price') || 'all'
  );
  const [selectedMaterial, setSelectedMaterial] = React.useState<string>(
    () => searchParams.get('material') || 'all'
  );
  const [sortBy, setSortBy] = React.useState<string>(
    () => searchParams.get('sort') || 'latest'
  );
  const [visibleCount, setVisibleCount] = React.useState<number>(PAGE_SIZE);
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  React.useEffect(() => {
    document.title = pageTitle;
    async function loadItems() {
      const prods = await getProducts({ status: 'live' });
      const matched = prods.filter((p) => p.collection === collectionSlug);
      if (matched.length > 0) {
        setAllItems(matched);
      }
    }
    loadItems();
  }, [collectionSlug, pageTitle]);

  React.useEffect(() => {
    document.body.style.overflow = mobileFilterOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileFilterOpen]);

  const syncUrlParams = React.useCallback(
    (next: { category: string; price: string; material: string; sort: string }) => {
      const params = new URLSearchParams();
      if (next.category !== 'all') params.set('category', next.category);
      if (next.price !== 'all') params.set('price', next.price);
      if (next.material !== 'all') params.set('material', next.material);
      if (next.sort !== 'latest') params.set('sort', next.sort);
      const qs = params.toString();
      router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    },
    [basePath, router]
  );

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
    syncUrlParams({ category: cat, price: priceRange, material: selectedMaterial, sort: sortBy });
  };

  const handlePriceChange = (price: string) => {
    setPriceRange(price);
    setVisibleCount(PAGE_SIZE);
    syncUrlParams({ category: selectedCategory, price, material: selectedMaterial, sort: sortBy });
  };

  const handleMaterialChange = (material: string) => {
    setSelectedMaterial(material);
    setVisibleCount(PAGE_SIZE);
    syncUrlParams({ category: selectedCategory, price: priceRange, material, sort: sortBy });
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    syncUrlParams({ category: selectedCategory, price: priceRange, material: selectedMaterial, sort });
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setPriceRange('all');
    setSelectedMaterial('all');
    setVisibleCount(PAGE_SIZE);
    syncUrlParams({ category: 'all', price: 'all', material: 'all', sort: sortBy });
  };

  // Dynamic category counts from actual product dataset; hide categories with 0 matches
  const categoryOptions = React.useMemo(() => {
    return categoryOrder
      .map((name) => ({
        name,
        count: allItems.filter((p) => getProductCategory(p) === name).length,
      }))
      .filter((c) => c.count > 0);
  }, [allItems, categoryOrder, getProductCategory]);

  // Combined 3-filter logic (Category && Price && Material)
  const filteredProducts = React.useMemo(() => {
    return allItems.filter((p) => {
      if (selectedCategory !== 'all' && getProductCategory(p) !== selectedCategory) {
        return false;
      }
      if (!matchesPriceRange(p.price, priceRange)) {
        return false;
      }
      if (selectedMaterial !== 'all' && getProductMaterial(p) !== selectedMaterial) {
        return false;
      }
      return true;
    });
  }, [allItems, selectedCategory, priceRange, selectedMaterial, getProductCategory]);

  // Sorting applied on filtered results
  const sortedProducts = React.useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === 'price-asc') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'popularity') {
      return list.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);
    }
    if (sortBy === 'best-selling') {
      return list.sort((a, b) => {
        const aScore = (a.salesCount ?? a.reviewCount) + (a.collectionTag === 'Bestseller' ? 100 : 0);
        const bScore = (b.salesCount ?? b.reviewCount) + (b.collectionTag === 'Bestseller' ? 100 : 0);
        return bScore - aScore;
      });
    }
    if (sortBy === 'name-asc') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [filteredProducts, sortBy]);

  const displayedProducts = sortedProducts.slice(0, visibleCount);
  const activeFilterCount = [
    selectedCategory !== 'all',
    priceRange !== 'all',
    selectedMaterial !== 'all',
  ].filter(Boolean).length;

  const renderFilterSections = (radioSuffix: string, onSelectDone?: () => void) => (
    <>
      <div className="flex items-center justify-between border-b border-[#EADFCB] pb-4">
        <h3 className="font-label text-[12px] uppercase tracking-[0.25em] text-[#2A1B17] font-semibold">
          FILTER PIECES
        </h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => {
              clearAllFilters();
              onSelectDone?.();
            }}
            className="font-label text-[10px] uppercase tracking-[0.14em] text-[#5D010A] hover:underline font-semibold cursor-pointer"
          >
            CLEAR ALL FILTERS
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-3">
        <h4 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#2A1B17] font-semibold">
          CATEGORIES
        </h4>
        <div className="space-y-2 font-sans text-sm text-[#2A1B17]">
          <button
            type="button"
            onClick={() => {
              handleCategoryChange('all');
              onSelectDone?.();
            }}
            className={`block w-full text-left transition-colors cursor-pointer ${
              selectedCategory === 'all' ? 'text-[#2A1B17] font-bold' : 'hover:text-[#8A5508]'
            }`}
          >
            {allCategoryLabel} ({allItems.length})
          </button>
          {categoryOptions.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                handleCategoryChange(cat.name);
                onSelectDone?.();
              }}
              className={`block w-full text-left transition-colors cursor-pointer ${
                selectedCategory === cat.name ? 'text-[#2A1B17] font-bold' : 'hover:text-[#8A5508]'
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* Price Ranges */}
      <div className="space-y-3 border-t border-[#EADFCB] pt-6">
        <h4 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#2A1B17] font-semibold">
          PRICE RANGE
        </h4>
        <div className="space-y-2 font-sans text-sm text-[#2A1B17]">
          {PRICE_RANGES.map((pr) => (
            <label key={pr.val} className="flex items-center gap-3 cursor-pointer hover:text-[#8A5508] font-medium">
              <input
                type="radio"
                name={`priceRange-${radioSuffix}`}
                checked={priceRange === pr.val}
                onChange={() => handlePriceChange(pr.val)}
                className="accent-[#5D010A]"
              />
              <span>{pr.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Material & Finish (gold collections only) */}
      {collectionSlug !== 'brooches' && (
      <div className="space-y-3 border-t border-[#EADFCB] pt-6">
        <h4 className="font-label text-[11px] uppercase tracking-[0.2em] text-[#2A1B17] font-semibold">
          MATERIAL &amp; FINISH
        </h4>
        <div className="space-y-2 font-sans text-sm text-[#2A1B17]">
          {MATERIAL_FINISHES.map((m) => (
            <label key={m.val} className="flex items-center gap-3 cursor-pointer hover:text-[#8A5508] font-medium">
              <input
                type="radio"
                name={`metalFinish-${radioSuffix}`}
                checked={selectedMaterial === m.val}
                onChange={() => handleMaterialChange(m.val)}
                className="accent-[#5D010A]"
              />
              <span>{m.label}</span>
            </label>
          ))}
        </div>
      </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#2A1B17] flex flex-col font-sans">
      <Header />

      <main className="flex-1">
        {/* Collection Header Banner */}
        <section className="bg-[#F5ECDD] border-b border-[#EADFCB] py-12 px-6 sm:px-8">
          <div className="max-w-[1440px] mx-auto space-y-3 text-center sm:text-left">
            <div className="font-label text-[11px] uppercase tracking-[0.22em] text-[#8A5508] font-semibold">
              <Link href="/" className="hover:text-[#2A1B17] transition-colors">HOME</Link>
              <span className="mx-2 text-[#6B5E55]/50">/</span>
              <span>{breadcrumbLabel}</span>
            </div>

            <h1 className="font-serif text-[38px] sm:text-[52px] font-bold text-[#2A1B17]">
              {headingLead} <span className="italic text-[#8A5508] font-light">{headingAccent}</span>
            </h1>
            <p className="text-[15px] sm:text-[16px] text-[#6B5E55] max-w-[65ch] leading-relaxed font-medium mx-auto sm:mx-0">
              {description}
            </p>
          </div>
        </section>

        <section className="max-w-[1440px] mx-auto px-6 sm:px-8 py-12">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Left Filter Rail (Desktop) */}
            <aside className="hidden lg:block w-[280px] shrink-0 space-y-8 bg-[#F5ECDD] p-6 border border-[#EADFCB] rounded-[4px] h-fit sticky top-28">
              {renderFilterSections('desktop')}
            </aside>

            {/* Right Product Grid Area */}
            <div className="flex-1 space-y-6">
              {/* Header Controls Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#F5ECDD] p-4 border border-[#EADFCB] rounded-[4px]">
                <div className="font-label text-[11px] uppercase tracking-[0.2em] text-[#2A1B17] font-bold">
                  SHOWING {displayedProducts.length} OF {sortedProducts.length} PIECES
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  {/* Mobile Filter Button */}
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(true)}
                    className="lg:hidden h-9 px-4 border border-[#C8923A] text-[#2A1B17] bg-[#FBF6EE] font-label text-[11px] uppercase tracking-[0.16em] font-semibold flex items-center gap-2 rounded-[2px] cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>FILTERS{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
                  </button>

                  {/* Sort Dropdown */}
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`sort-${collectionSlug}`}
                      className="font-label text-[11px] uppercase tracking-[0.16em] text-[#2A1B17] hidden sm:inline font-semibold"
                    >
                      SORT BY:
                    </label>
                    <select
                      id={`sort-${collectionSlug}`}
                      value={sortBy}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="bg-[#FBF6EE] border border-[#EADFCB] text-[#2A1B17] font-sans text-xs px-3 py-1.5 rounded-[2px] outline-none focus:border-[#C8923A] cursor-pointer"
                    >
                      <option value="latest">Latest Arrivals</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="popularity">Popularity</option>
                      {includeBestSellingSort && <option value="best-selling">Best Selling</option>}
                      <option value="name-asc">Name: A to Z</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Active Filters Bar */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => handleCategoryChange('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5ECDD] border border-[#C8923A]/50 rounded-[2px] font-label text-[10px] uppercase tracking-[0.14em] text-[#2A1B17] cursor-pointer hover:border-[#5D010A]"
                    >
                      <span>{selectedCategory}</span>
                      <X className="w-3 h-3 text-[#5D010A]" />
                    </button>
                  )}
                  {priceRange !== 'all' && (
                    <button
                      type="button"
                      onClick={() => handlePriceChange('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5ECDD] border border-[#C8923A]/50 rounded-[2px] font-label text-[10px] uppercase tracking-[0.14em] text-[#2A1B17] cursor-pointer hover:border-[#5D010A]"
                    >
                      <span>{PRICE_RANGES.find((p) => p.val === priceRange)?.label}</span>
                      <X className="w-3 h-3 text-[#5D010A]" />
                    </button>
                  )}
                  {selectedMaterial !== 'all' && (
                    <button
                      type="button"
                      onClick={() => handleMaterialChange('all')}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5ECDD] border border-[#C8923A]/50 rounded-[2px] font-label text-[10px] uppercase tracking-[0.14em] text-[#2A1B17] cursor-pointer hover:border-[#5D010A]"
                    >
                      <span>{selectedMaterial}</span>
                      <X className="w-3 h-3 text-[#5D010A]" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="font-label text-[10px] uppercase tracking-[0.14em] text-[#5D010A] hover:underline font-semibold ml-1 cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}

              {/* Product Grid */}
              {displayedProducts.length > 0 ? (
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
                  {displayedProducts.map((product, idx) => (
                    <ProductCard key={product.id} product={product} priority={idx < 4} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 space-y-4 bg-[#F5ECDD] border border-[#EADFCB] rounded-[4px]">
                  <KolamDivider />
                  <p className="font-serif text-2xl text-[#2A1B17]">{emptyText}</p>
                  <p className="font-sans text-sm text-[#6B5E55] font-medium">
                    Adjust your category, price range, or material &amp; finish selection.
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="h-10 px-6 bg-[#5D010A] text-[#FBF6EE] font-label text-[11px] uppercase tracking-[0.2em] font-semibold rounded-[2px] hover:bg-[#3D0006] cursor-pointer"
                  >
                    CLEAR ALL FILTERS
                  </button>
                </div>
              )}

              {/* Load More Button */}
              {displayedProducts.length < sortedProducts.length && (
                <div className="pt-8 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="h-[48px] px-9 bg-[#5D010A] text-[#FBF6EE] font-label text-xs uppercase tracking-[0.2em] font-semibold rounded-[2px] shadow-sm hover:bg-[#3D0006] transition-colors cursor-pointer"
                  >
                    LOAD MORE PIECES ({sortedProducts.length - displayedProducts.length} REMAINING)
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-[#2A1B17]/60 backdrop-blur-xs flex justify-end lg:hidden">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Filter ${collectionSlug}`}
              className="w-full max-w-[330px] bg-[#F5ECDD] h-full p-6 space-y-6 overflow-y-auto border-l border-[#EADFCB] shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-[#EADFCB] pb-3">
                <span className="font-label text-[11px] uppercase tracking-[0.22em] text-[#8A5508] font-semibold">
                  {breadcrumbLabel} FILTERS
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 text-[#2A1B17] hover:text-[#5D010A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 flex-1">
                {renderFilterSections('mobile')}
              </div>

              <div className="pt-4 border-t border-[#EADFCB] flex gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="flex-1 h-11 border border-[#8A5508] text-[#5D010A] font-label text-[10.5px] uppercase tracking-[0.14em] font-semibold rounded-[2px] cursor-pointer"
                  >
                    CLEAR ALL
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 h-11 bg-[#5D010A] text-[#FBF6EE] font-label text-[10.5px] uppercase tracking-[0.14em] font-semibold rounded-[2px] cursor-pointer"
                >
                  VIEW {sortedProducts.length} PIECES
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export function CollectionCatalog(props: CollectionCatalogProps) {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#FBF6EE]" />}>
      <CollectionCatalogInner {...props} />
    </React.Suspense>
  );
}
