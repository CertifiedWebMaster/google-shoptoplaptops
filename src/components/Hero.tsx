import { FormEvent } from 'react';
import { ArrowRight, Search, Volume2, VolumeX } from 'lucide-react';
import { formatMoney, HERO_IMAGE, PRODUCTS } from '../data/catalog';
import { CatalogFilter, InfoModalType, Product } from '../types/store';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onShopCatalog: () => void;
  onSelectCategory: (category: CatalogFilter) => void;
  onOpenWholesale: () => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenInfo: (type: InfoModalType) => void;
  onOpenAndroidModal: () => void;
  soundMuted: boolean;
  onToggleSound: () => void;
}

const TOTAL_LAPTOP_COUNT = PRODUCTS.filter((p) => p.category === 'Laptops').length;

const QUICK_CATEGORIES: Array<{
  category: CatalogFilter;
  label: string;
  image: string;
  blurb: string;
}> = [
  {
    category: 'Hot Top 20',
    label: 'Hot Top 20',
    image: '/src/assets/images/product_macbook_silver_1798000237435.jpg',
    blurb: '25% Off Retail Match',
  },
  {
    category: 'Top 50 Clearance',
    label: 'Top 50 Clearance',
    image: '/src/assets/images/product_laptop_business_1798000238373.jpg',
    blurb: 'ShopGoodwill · From $38.50',
  },
  {
    category: 'Laptops',
    label: 'All Laptops',
    image: '/src/assets/images/product_macbook_silver_1798000237435.jpg',
    blurb: `${TOTAL_LAPTOP_COUNT} Models In Stock`,
  },
  {
    category: 'Desktops',
    label: 'Desktops',
    image: '/src/assets/images/product_desktop_micro_1798000237263.jpg',
    blurb: 'From $299',
  },
  {
    category: 'Monitors',
    label: 'Monitors',
    image: '/src/assets/images/product_monitor_ultrawide_1798000237753.jpg',
    blurb: 'From $139',
  },
  {
    category: 'Servers',
    label: 'Rack Servers',
    image: '/src/assets/images/product_server_rack_1798000240058.jpg',
    blurb: 'From $1,099',
  },
];

export function Hero({
  searchQuery,
  onSearchChange,
  onShopCatalog,
  onSelectCategory,
  onOpenWholesale,
  onOpenProduct,
  onQuickAdd,
  onOpenInfo,
  onOpenAndroidModal,
  soundMuted,
  onToggleSound,
}: HeroProps) {
  const hotDeal1 =
    PRODUCTS.find((p) => p.hotTop20Rank === 1) ?? PRODUCTS[0];
  const hotDeal2 =
    PRODUCTS.find((p) => p.hotTop20Rank === 2) ?? PRODUCTS[1];

  const deal1Savings = (hotDeal1.matchedRetailPrice ?? hotDeal1.msrp) - hotDeal1.price;
  const deal2Savings = (hotDeal2.matchedRetailPrice ?? hotDeal2.msrp) - hotDeal2.price;

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSelectCategory('All');
    onShopCatalog();
  };

  const jumpToCategory = (category: CatalogFilter) => {
    onSelectCategory(category);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="top" className="border-b border-[#D8E2DC] bg-[#F3F6F4]">
      {/* Prominent search & Android app utility strip */}
      <div className="border-b border-[#D8E2DC] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full max-w-2xl items-center overflow-hidden rounded-md border border-[#9BB0A3] bg-white focus-within:border-[#065F46] focus-within:ring-2 focus-within:ring-[#39FF14]/35"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Hot Top 20, Top 50 Clearance, MacBook, ThinkPad, Inspiron..."
              aria-label="Search Shop Laptops Online"
              className="h-10 flex-1 bg-white px-3.5 text-sm text-[#070B08] placeholder:text-[#5C6F64] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search inventory"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-[#050806] px-4 text-sm font-bold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </form>

          <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs font-medium text-[#425249]">
            <PWAInstallButton onOpenGuide={onOpenAndroidModal} variant="compact" />
            <span className="hidden whitespace-nowrap lg:inline">
              Order Help: 1-800-555-0194
            </span>
            <button
              type="button"
              onClick={() => onOpenInfo('grading')}
              className="hidden whitespace-nowrap font-semibold text-[#065F46] hover:underline sm:inline"
            >
              Grading Guide
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={!soundMuted}
              aria-label={soundMuted ? 'Unmute interface sounds' : 'Mute interface sounds'}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#C6D5CC] bg-white px-2.5 text-xs font-semibold text-[#070B08] transition-colors hover:border-[#065F46] hover:text-[#065F46]"
            >
              {soundMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#5C6F64]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#065F46]" aria-hidden="true" />
              )}
              <span>{soundMuted ? 'Sound Off' : 'Sound On'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main asymmetric promo grid */}
      <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          {/* Left 8-col Hero Banner */}
          <div className="relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-lg border border-[#14532D] bg-[#050806] lg:col-span-8 lg:min-h-[440px]">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Shop Laptops Online flagship black and emerald ultrabook showcase"
              category="Laptops"
              eager
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#050806]/95 via-[#042F22]/78 to-[#050806]/25"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-xl p-6 sm:p-10">
              <p className="text-xs font-bold tracking-wider text-[#39FF14] uppercase">
                Shop Laptops Online · Hot Top 20 Retail Match
              </p>
              <h1 className="font-display text-balance mt-2.5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.08] font-bold tracking-tight text-white">
                Top 20 laptops — price-matched &amp; 25% off.
              </h1>
              <p className="mt-3.5 max-w-md text-sm leading-relaxed text-neutral-200 sm:text-base">
                We matched the top 20 best-selling laptops across Google Shopping, Walmart.com,
                and Staples.com — then took an automatic 25% off every single one, plus 1-year free
                warranty.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => jumpToCategory('Hot Top 20')}
                  className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-md bg-[#39FF14] px-6 text-sm font-bold text-[#050806] transition-colors hover:bg-[#52FF33]"
                >
                  Shop Hot Top 20 (25% Off)
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToCategory('Top 50 Clearance')}
                  className="inline-flex h-11 items-center whitespace-nowrap rounded-md border border-white/75 bg-[#050806]/55 px-5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:border-[#39FF14] hover:bg-white hover:text-[#050806]"
                >
                  Top 50 Clearance
                </button>
                <PWAInstallButton onOpenGuide={onOpenAndroidModal} variant="hero" />
              </div>
            </div>
          </div>

          {/* Right 4-col stacked Hot Top 20 deal cards */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {/* Hot Top 20 #1 */}
            <div className="flex flex-1 flex-col justify-between rounded-lg border border-[#D8E2DC] bg-white p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#070B08]">
                    Hot Top 20 · #1 Best Seller
                  </h2>
                  <span className="text-xs font-bold text-[#065F46] tabular-nums">
                    25% Off · Save ${formatMoney(deal1Savings)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(hotDeal1)}
                    className="h-24 w-28 shrink-0 overflow-hidden rounded-md bg-[#EAF0EC]"
                  >
                    <ResilientImage
                      src={hotDeal1.image}
                      alt={hotDeal1.imageAlt}
                      category={hotDeal1.category}
                      eager
                      className="h-full w-full object-cover transition-transform duration-150 hover:scale-105"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(hotDeal1)}
                      className="line-clamp-2 text-left text-sm font-semibold text-[#070B08] transition-colors hover:text-[#065F46] hover:underline"
                    >
                      {hotDeal1.name}
                    </button>
                    <p className="mt-1 line-clamp-1 text-xs text-[#425249]">
                      Matched {hotDeal1.retailSource} ${formatMoney(hotDeal1.matchedRetailPrice ?? hotDeal1.msrp)}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-xl font-bold text-[#070B08] tabular-nums">
                        ${formatMoney(hotDeal1.price)}
                      </span>
                      <span className="font-mono text-xs text-[#5C6F64] line-through tabular-nums">
                        ${formatMoney(hotDeal1.matchedRetailPrice ?? hotDeal1.msrp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#EAF0EC] pt-3.5">
                <button
                  type="button"
                  onClick={() => onQuickAdd(hotDeal1)}
                  className="inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-md bg-[#39FF14] px-4 text-xs font-bold text-[#050806] transition-colors hover:bg-[#2BE00C]"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProduct(hotDeal1)}
                  className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#C6D5CC] px-3 text-xs font-semibold text-[#070B08] transition-colors hover:border-[#065F46] hover:text-[#065F46]"
                >
                  Specs
                </button>
              </div>
            </div>

            {/* Hot Top 20 #2 */}
            <div className="flex flex-1 flex-col justify-between rounded-lg border border-[#D8E2DC] bg-white p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#070B08]">
                    Hot Top 20 · #2 Best Seller
                  </h2>
                  <span className="text-xs font-bold text-[#065F46] tabular-nums">
                    25% Off · Save ${formatMoney(deal2Savings)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(hotDeal2)}
                    className="h-24 w-28 shrink-0 overflow-hidden rounded-md bg-[#EAF0EC]"
                  >
                    <ResilientImage
                      src={hotDeal2.image}
                      alt={hotDeal2.imageAlt}
                      category={hotDeal2.category}
                      eager
                      className="h-full w-full object-cover transition-transform duration-150 hover:scale-105"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(hotDeal2)}
                      className="line-clamp-2 text-left text-sm font-semibold text-[#070B08] transition-colors hover:text-[#065F46] hover:underline"
                    >
                      {hotDeal2.name}
                    </button>
                    <p className="mt-1 line-clamp-1 text-xs text-[#425249]">
                      Matched {hotDeal2.retailSource} ${formatMoney(hotDeal2.matchedRetailPrice ?? hotDeal2.msrp)}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-xl font-bold text-[#070B08] tabular-nums">
                        ${formatMoney(hotDeal2.price)}
                      </span>
                      <span className="font-mono text-xs text-[#5C6F64] line-through tabular-nums">
                        ${formatMoney(hotDeal2.matchedRetailPrice ?? hotDeal2.msrp)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#EAF0EC] pt-3.5">
                <button
                  type="button"
                  onClick={() => onQuickAdd(hotDeal2)}
                  className="inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-md bg-[#050806] px-4 text-xs font-bold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => jumpToCategory('Hot Top 20')}
                  className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#C6D5CC] px-3 text-xs font-semibold text-[#070B08] transition-colors hover:border-[#065F46] hover:text-[#065F46]"
                >
                  All 20
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Shop by Category tile strip */}
        <div className="mt-6 rounded-lg border border-[#D8E2DC] bg-white p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[#070B08]">
              Shop by Category
            </h2>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('All');
                onShopCatalog();
              }}
              className="text-xs font-semibold text-[#065F46] hover:underline"
            >
              View All Hardware ({PRODUCTS.length})
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {QUICK_CATEGORIES.map((item) => (
              <button
                key={item.category}
                type="button"
                onClick={() => jumpToCategory(item.category)}
                className="group flex flex-col items-center text-center"
              >
                <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md border border-[#D8E2DC] bg-[#EAF0EC] transition-colors group-hover:border-[#065F46]">
                  <ResilientImage
                    src={item.image}
                    alt={item.label}
                    category={item.label}
                    className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2.5 text-sm font-semibold text-[#070B08] transition-colors group-hover:text-[#065F46] group-hover:underline">
                  {item.label}
                </span>
                <span className="font-mono text-xs text-[#5C6F64] tabular-nums">
                  {item.blurb}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Clean 4-column commitment strip */}
        <div className="mt-4 grid grid-cols-2 divide-y divide-[#14532D] rounded-lg border border-[#14532D] bg-[#050806] text-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <button
            type="button"
            onClick={() => onOpenInfo('warranty')}
            className="group p-4 text-left transition-colors hover:bg-[#062818] sm:px-5"
          >
            <p className="font-display text-sm font-bold text-white group-hover:text-[#39FF14]">
              1-Year Free Warranty
            </p>
            <p className="mt-0.5 text-xs text-neutral-300">
              2-Yr &amp; 5-Yr options at checkout
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenInfo('returns')}
            className="group p-4 text-left transition-colors hover:bg-[#062818] sm:px-5"
          >
            <p className="font-display text-sm font-bold text-white group-hover:text-[#39FF14]">
              30-Day Returns
            </p>
            <p className="mt-0.5 text-xs text-neutral-300">
              No hidden restocking fees
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenInfo('certification')}
            className="group p-4 text-left transition-colors hover:bg-[#062818] sm:px-5"
          >
            <p className="font-display text-sm font-bold text-white group-hover:text-[#39FF14]">
              Walmart &amp; Staples Match
            </p>
            <p className="mt-0.5 text-xs text-neutral-300">
              Top 20 matched + extra 25% off
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenWholesale}
            className="group p-4 text-left transition-colors hover:bg-[#062818] sm:px-5"
          >
            <p className="font-display text-sm font-bold text-white group-hover:text-[#39FF14]">
              Bulk &amp; B2B Pricing
            </p>
            <p className="mt-0.5 text-xs text-neutral-300">
              Volume tiers &amp; Net 30 terms
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
