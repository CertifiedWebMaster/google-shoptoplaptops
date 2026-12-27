import { useState } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { CatalogFilter } from '../types/store';

interface HeaderProps {
  selectedCategory: CatalogFilter;
  cartCount: number;
  onOpenCart: () => void;
  onSelectCategory: (category: CatalogFilter) => void;
  onOpenWholesale: () => void;
}

export function Header({
  selectedCategory,
  cartCount,
  onOpenCart,
  onSelectCategory,
  onOpenWholesale,
}: HeaderProps) {
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  const navigateToCategory = (category: CatalogFilter) => {
    onSelectCategory(category);
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="sticky top-0 z-40">
      {showAnnouncement && (
        <div className="hidden h-8 items-center justify-center border-b border-[#39FF14]/25 bg-[#042F22] px-4 text-xs font-medium text-white sm:flex">
          <div className="flex w-full max-w-[1280px] items-center justify-between gap-4">
            <span className="hidden sm:inline" aria-hidden="true" />
            <p className="truncate text-center text-white/95">
              <span className="font-bold text-[#39FF14]">Hot Top 20</span> (25% Off Walmart &amp; Staples Match) · Top 50 Clearance Laptops from $38.50 · Free US shipping $199+ · Code <span className="font-mono font-bold text-[#39FF14]">SHOP10</span>
            </p>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="shrink-0 rounded p-0.5 text-white/80 transition-colors hover:text-[#39FF14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39FF14]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-[#14532D] bg-[#050806] text-white shadow-xs">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-8 px-4 sm:h-16 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory('Hot Top 20');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-white transition-opacity hover:opacity-90 sm:text-lg"
          >
            SHOP LAPTOPS <span className="text-[#39FF14]">ONLINE</span>
          </a>

          <nav
            aria-label="Primary categories"
            className="hidden items-center gap-7 text-sm font-medium text-neutral-300 md:flex"
          >
            <button
              type="button"
              onClick={() => navigateToCategory('Hot Top 20')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 font-semibold transition-colors ${
                selectedCategory === 'Hot Top 20'
                  ? 'border-[#39FF14] text-[#39FF14]'
                  : 'border-transparent text-white hover:border-[#39FF14] hover:text-[#39FF14]'
              }`}
            >
              Hot Top 20
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('Top 50 Clearance')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 font-semibold transition-colors ${
                selectedCategory === 'Top 50 Clearance'
                  ? 'border-[#39FF14] text-[#39FF14]'
                  : 'border-transparent text-white hover:border-[#39FF14] hover:text-[#39FF14]'
              }`}
            >
              Top 50 Clearance
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('Laptops')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                selectedCategory === 'Laptops'
                  ? 'border-[#39FF14] font-semibold text-[#39FF14]'
                  : 'border-transparent hover:border-[#39FF14] hover:text-white'
              }`}
            >
              Laptops
            </button>
            <button
              type="button"
              onClick={() => navigateToCategory('Desktops')}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                selectedCategory === 'Desktops'
                  ? 'border-[#39FF14] font-semibold text-[#39FF14]'
                  : 'border-transparent hover:border-[#39FF14] hover:text-white'
              }`}
            >
              Desktops
            </button>
            <button
              type="button"
              onClick={onOpenWholesale}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 transition-colors hover:border-[#39FF14] hover:text-white"
            >
              Wholesale
            </button>
          </nav>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#39FF14] px-4 py-2 text-sm font-bold text-[#050806] transition-colors hover:bg-[#52FF33] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ShoppingCart className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>
        </div>
      </header>
    </div>
  );
}
