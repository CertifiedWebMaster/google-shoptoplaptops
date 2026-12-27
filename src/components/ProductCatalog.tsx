import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, SlidersHorizontal, Tag } from 'lucide-react';
import { CATEGORIES, formatMoney, PRODUCTS } from '../data/catalog';
import {
  Brand,
  CatalogFilter,
  CosmeticGrade,
  Product,
  RetailSource,
} from '../types/store';
import { playRemove, playTabSwitch } from '../utils/soundEffects';
import { ResilientImage } from './ResilientImage';

interface ProductCatalogProps {
  selectedCategory: CatalogFilter;
  onSelectCategory: (category: CatalogFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onQuickAdd: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'savings';
type PriceBand = 'all' | 'under-300' | '300-500' | 'over-500';

const BRANDS: Array<Brand | 'All'> = [
  'All',
  'Apple',
  'HP',
  'Dell',
  'Lenovo',
  'Acer',
  'ASUS',
  'Microsoft',
  'Samsung',
  'MSI',
  'LG',
  'Toshiba',
  'Gateway',
  'Panasonic',
  'Cisco',
];

const SOURCES: Array<RetailSource | 'All'> = [
  'All',
  'Walmart.com',
  'Staples.com',
  'ShopGoodwill.com',
  'Enterprise Refurb',
];

export function ProductCatalog({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onQuickAdd,
  onOpenProduct,
}: ProductCatalogProps) {
  const [selectedBrand, setSelectedBrand] = useState<Brand | 'All'>('All');
  const [selectedSource, setSelectedSource] = useState<RetailSource | 'All'>('All');
  const [selectedGrade, setSelectedGrade] = useState<CosmeticGrade | 'All'>('All');
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const pageSize =
    selectedCategory === 'Hot Top 20'
      ? 20
      : selectedCategory === 'Top 50 Clearance'
        ? 25
        : 12;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: PRODUCTS.length,
      'Hot Top 20': PRODUCTS.filter((p) => p.hotTop20).length,
      'Top 50 Clearance': PRODUCTS.filter((p) => p.clearanceTop50).length,
    };
    for (const p of PRODUCTS) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (selectedCategory === 'Hot Top 20') {
        if (!product.hotTop20) return false;
      } else if (selectedCategory === 'Top 50 Clearance') {
        if (!product.clearanceTop50) return false;
      } else if (
        selectedCategory !== 'All' &&
        product.category !== selectedCategory
      ) {
        return false;
      }
      if (selectedBrand !== 'All' && product.brand !== selectedBrand) {
        return false;
      }
      if (selectedSource !== 'All' && product.retailSource !== selectedSource) {
        return false;
      }
      if (selectedGrade !== 'All' && product.defaultGrade !== selectedGrade) {
        return false;
      }
      if (priceBand === 'under-300' && product.price >= 300) {
        return false;
      }
      if (
        priceBand === '300-500' &&
        (product.price < 300 || product.price > 500)
      ) {
        return false;
      }
      if (priceBand === 'over-500' && product.price <= 500) {
        return false;
      }
      if (q.length > 0) {
        const haystack =
          `${product.name} ${product.brand} ${product.sku} ${product.category} ${product.retailSource ?? ''} ${product.hotTop20 ? 'hot top 20' : ''} ${product.clearanceTop50 ? 'top 50 clearance shopgoodwill goodwill' : ''} ${product.summary}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'savings') {
        const baseA = a.matchedRetailPrice ?? a.msrp;
        const baseB = b.matchedRetailPrice ?? b.msrp;
        const savingsA = baseA > 0 ? (baseA - a.price) / baseA : 0;
        const savingsB = baseB > 0 ? (baseB - b.price) / baseB : 0;
        return savingsB - savingsA;
      }
      if (selectedCategory === 'Top 50 Clearance') {
        return (a.clearanceRank ?? 99) - (b.clearanceRank ?? 99);
      }
      if (a.hotTop20 && b.hotTop20) {
        return (a.hotTop20Rank ?? 99) - (b.hotTop20Rank ?? 99);
      }
      if (a.hotTop20 !== b.hotTop20) {
        return a.hotTop20 ? -1 : 1;
      }
      if (a.clearanceTop50 && b.clearanceTop50) {
        return (a.clearanceRank ?? 99) - (b.clearanceRank ?? 99);
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    priceBand,
    searchQuery,
    selectedBrand,
    selectedCategory,
    selectedGrade,
    selectedSource,
    sortBy,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedCategory,
    selectedBrand,
    selectedSource,
    selectedGrade,
    priceBand,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const visibleProducts = useMemo(() => {
    if (showAll) return filteredProducts;
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, pageSize, safePage, showAll]);

  const clearFilters = () => {
    playRemove();
    onSearchChange('');
    onSelectCategory('All');
    setSelectedBrand('All');
    setSelectedSource('All');
    setSelectedGrade('All');
    setPriceBand('all');
    setSortBy('featured');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBrand !== 'All' ||
    selectedSource !== 'All' ||
    selectedGrade !== 'All' ||
    priceBand !== 'all';

  const scrollToCatalogTop = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="catalog" className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 border-b border-[#D8E2DC] pb-4 md:flex-row md:items-end">
        <div>
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold tracking-tight text-[#070B08]">
            {selectedCategory === 'Hot Top 20' && (
              <Flame className="h-6 w-6 text-[#065F46]" aria-hidden="true" />
            )}
            {selectedCategory === 'Top 50 Clearance' && (
              <Tag className="h-6 w-6 text-[#065F46]" aria-hidden="true" />
            )}
            <span>
              {selectedCategory === 'Hot Top 20'
                ? 'Hot Top 20 Best-Selling Laptops — 25% Off Retail Match'
                : selectedCategory === 'Top 50 Clearance'
                  ? 'Top 50 Clearance Laptops — ShopGoodwill.com Relist (+75% Markup)'
                  : selectedCategory === 'All'
                    ? 'All Laptops & In-Stock IT Hardware'
                    : `${selectedCategory} Inventory`}
            </span>
          </h2>
          <p className="mt-1 text-sm text-[#425249]">
            {searchQuery.trim()
              ? `Showing results for "${searchQuery.trim()}"`
              : selectedCategory === 'Hot Top 20'
                ? 'Top 20 Google Shopping sellers matched to Walmart.com & Staples.com prices with an automatic 25% discount.'
                : selectedCategory === 'Top 50 Clearance'
                  ? '50 inspected laptops sourced from ShopGoodwill.com auctions, cleaned, tested, backed by a 1-year free warranty, and relisted at a 75% markup.'
                  : 'Includes Hot Top 20 (Walmart & Staples), Top 50 Clearance (ShopGoodwill.com), and certified enterprise refurb hardware.'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#065F46] hover:underline"
            >
              Reset filters
            </button>
          )}
          <p className="font-mono text-xs text-[#5C6F64] tabular-nums">
            Showing {visibleProducts.length} of {filteredProducts.length} items
          </p>
        </div>
      </div>

      {/* Category tabs & filter dropdowns */}
      <div className="mt-5 flex flex-col gap-3">
        <div
          role="tablist"
          aria-label="Filter inventory by category"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#D8E2DC] bg-white p-1"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const count = categoryCounts[category] ?? 0;
            const isHotTab = category === 'Hot Top 20';
            const isClearanceTab = category === 'Top 50 Clearance';
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playTabSwitch();
                  onSelectCategory(category);
                }}
                className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors tabular-nums ${
                  active
                    ? isHotTab
                      ? 'bg-[#050806] text-[#39FF14] ring-1 ring-[#39FF14]/60'
                      : isClearanceTab
                        ? 'bg-[#064E3B] text-white'
                        : 'bg-[#050806] text-white'
                    : isHotTab
                      ? 'text-[#065F46] hover:bg-[#ECFDF5]'
                      : isClearanceTab
                        ? 'text-[#070B08] hover:bg-[#EAF0EC]'
                        : 'text-[#425249] hover:bg-[#EAF0EC] hover:text-[#070B08]'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <label className="sr-only" htmlFor="filter-source">
              Catalog Source
            </label>
            <select
              id="filter-source"
              value={selectedSource}
              onChange={(e) =>
                setSelectedSource(e.target.value as RetailSource | 'All')
              }
              className="h-10 w-full rounded-md border border-[#C6D5CC] bg-white px-2.5 text-xs font-medium text-[#070B08] focus:border-[#065F46] focus:outline-none"
            >
              {SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source === 'All' ? 'All Sources' : source}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="sr-only" htmlFor="filter-brand">
              Brand
            </label>
            <select
              id="filter-brand"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value as Brand | 'All')}
              className="h-10 w-full rounded-md border border-[#C6D5CC] bg-white px-2.5 text-xs font-medium text-[#070B08] focus:border-[#065F46] focus:outline-none"
            >
              {BRANDS.map((brand) => (
                <option key={brand} value={brand}>
                  {brand === 'All' ? 'All Brands' : brand}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="sr-only" htmlFor="filter-price">
              Price Range
            </label>
            <select
              id="filter-price"
              value={priceBand}
              onChange={(e) => setPriceBand(e.target.value as PriceBand)}
              className="h-10 w-full rounded-md border border-[#C6D5CC] bg-white px-2.5 text-xs font-medium text-[#070B08] focus:border-[#065F46] focus:outline-none"
            >
              <option value="all">All Prices</option>
              <option value="under-300">Under $300</option>
              <option value="300-500">$300 – $500</option>
              <option value="over-500">Over $500</option>
            </select>
          </div>

          <div>
            <label className="sr-only" htmlFor="filter-grade">
              Condition Grade
            </label>
            <select
              id="filter-grade"
              value={selectedGrade}
              onChange={(e) =>
                setSelectedGrade(e.target.value as CosmeticGrade | 'All')
              }
              className="h-10 w-full rounded-md border border-[#C6D5CC] bg-white px-2.5 text-xs font-medium text-[#070B08] focus:border-[#065F46] focus:outline-none"
            >
              <option value="All">All Conditions</option>
              <option value="Factory New">Factory New</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
              <option value="Grade C">Grade C</option>
            </select>
          </div>

          <div className="relative col-span-2 sm:col-span-1">
            <SlidersHorizontal
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6F64]"
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="sort-products">
              Sort products
            </label>
            <select
              id="sort-products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 w-full rounded-md border border-[#C6D5CC] bg-white pr-2.5 pl-8 text-xs font-medium text-[#070B08] focus:border-[#065F46] focus:outline-none"
            >
              <option value="featured">Sort: Top Ranked</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="savings">Biggest Savings %</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[#D8E2DC] bg-white px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-[#070B08]">
            No hardware matched your filters
          </p>
          <p className="mt-2 text-sm text-[#5C6F64]">
            Try clearing your search term or selecting another source, brand, or price range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex h-10 items-center rounded-md bg-[#39FF14] px-5 text-sm font-bold text-[#050806] transition-colors hover:bg-[#2BE00C]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => {
              const comparePrice = product.matchedRetailPrice ?? product.msrp;
              const savingsDollars = Math.max(0, comparePrice - product.price);
              const isHot = Boolean(product.hotTop20);
              const isClearance = Boolean(product.clearanceTop50);

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#D8E2DC] bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#065F46] hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="block w-full overflow-hidden bg-[#EAF0EC] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#39FF14]"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.imageAlt}
                      category={product.category}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      {isHot ? (
                        <span className="truncate font-bold tracking-wide text-[#065F46] uppercase tabular-nums">
                          Hot Top 20 · #{product.hotTop20Rank}
                        </span>
                      ) : isClearance ? (
                        <span className="truncate font-bold tracking-wide text-[#070B08] uppercase tabular-nums">
                          Top 50 Clearance · #{product.clearanceRank}
                        </span>
                      ) : (
                        <span className="truncate font-semibold tracking-wide text-[#5C6F64] uppercase">
                          {product.brand} · {product.retailSource ?? product.defaultGrade}
                        </span>
                      )}
                      <span className="shrink-0 font-mono text-[#5C6F64] tabular-nums">
                        {product.stockCount} left
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="mt-2 text-left"
                    >
                      <h3 className="font-display line-clamp-2 text-[16px] leading-snug font-semibold text-[#070B08] transition-colors group-hover:text-[#065F46] group-hover:underline">
                        {product.name}
                      </h3>
                    </button>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#425249]">
                      {product.summary}
                    </p>

                    <div className="mt-auto pt-4">
                      <div className="border-t border-[#EAF0EC] pt-3.5">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-2xl font-bold text-[#070B08] tabular-nums">
                            ${formatMoney(product.price)}
                          </span>
                          {savingsDollars > 0 && (
                            <span className="font-mono text-xs text-[#5C6F64] line-through tabular-nums">
                              ${formatMoney(comparePrice)}
                            </span>
                          )}
                        </div>
                        {isHot ? (
                          <p className="mt-0.5 text-xs font-bold text-[#065F46] tabular-nums">
                            25% Off {product.retailSource} Match · Save ${formatMoney(savingsDollars)}
                          </p>
                        ) : isClearance && typeof product.goodwillBasePrice === 'number' ? (
                          <p className="mt-0.5 text-xs font-semibold text-[#065F46] tabular-nums">
                            ShopGoodwill ${formatMoney(product.goodwillBasePrice)} + 75% Markup · {product.defaultGrade}
                          </p>
                        ) : savingsDollars > 0 ? (
                          <p className="mt-0.5 text-xs font-bold text-[#065F46] tabular-nums">
                            Save ${formatMoney(savingsDollars)}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs font-medium text-[#425249]">
                            Price-matched to {product.retailSource}
                          </p>
                        )}
                      </div>

                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-md bg-[#39FF14] px-4 text-xs font-bold text-[#050806] transition-colors hover:bg-[#2BE00C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#050806]"
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#050806] bg-[#050806] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#064E3B] hover:text-[#39FF14]"
                        >
                          {product.configurable ? 'Configure' : 'Specs'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination & View All bar */}
          {filteredProducts.length > pageSize && (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#D8E2DC] pt-6 sm:flex-row">
              <p className="font-mono text-xs text-[#5C6F64] tabular-nums">
                {showAll
                  ? `Showing all ${filteredProducts.length} matching items`
                  : `Page ${safePage} of ${totalPages} · ${filteredProducts.length} total items`}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {!showAll && (
                  <>
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => {
                        setCurrentPage((p) => Math.max(1, p - 1));
                        scrollToCatalogTop();
                      }}
                      className="inline-flex h-10 items-center gap-1 rounded-md border border-[#C6D5CC] bg-white px-3 text-xs font-semibold text-[#070B08] transition-colors hover:border-[#065F46] hover:text-[#065F46] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                      (page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => {
                            setCurrentPage(page);
                            scrollToCatalogTop();
                          }}
                          className={`font-mono inline-flex h-10 w-10 items-center justify-center rounded-md border text-xs font-bold tabular-nums transition-colors ${
                            page === safePage
                              ? 'border-[#050806] bg-[#050806] text-[#39FF14]'
                              : 'border-[#C6D5CC] bg-white text-[#070B08] hover:border-[#065F46] hover:text-[#065F46]'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1));
                        scrollToCatalogTop();
                      }}
                      className="inline-flex h-10 items-center gap-1 rounded-md border border-[#C6D5CC] bg-white px-3 text-xs font-semibold text-[#070B08] transition-colors hover:border-[#065F46] hover:text-[#065F46] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex h-10 items-center rounded-md border border-[#050806] bg-white px-3.5 text-xs font-semibold text-[#050806] transition-colors hover:bg-[#050806] hover:text-[#39FF14]"
                >
                  {showAll
                    ? `Paginate (${pageSize}/page)`
                    : `View All (${filteredProducts.length})`}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
