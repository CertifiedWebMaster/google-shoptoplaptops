import { Flame, Laptop, ShoppingCart, Tag } from 'lucide-react';
import { CatalogFilter } from '../types/store';
import { playTabSwitch } from '../utils/soundEffects';

interface MobileBottomNavProps {
  selectedCategory: CatalogFilter;
  cartCount: number;
  onSelectCategory: (category: CatalogFilter) => void;
  onOpenCart: () => void;
}

export function MobileBottomNav({
  selectedCategory,
  cartCount,
  onSelectCategory,
  onOpenCart,
}: MobileBottomNavProps) {
  const jumpTo = (category: CatalogFilter) => {
    playTabSwitch();
    onSelectCategory(category);
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav
      aria-label="Mobile app navigation"
      className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#14532D] bg-[#050806]/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        <button
          type="button"
          onClick={() => jumpTo('Hot Top 20')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            selectedCategory === 'Hot Top 20'
              ? 'text-[#39FF14]'
              : 'text-neutral-300 hover:text-white'
          }`}
        >
          <Flame className="h-5 w-5" aria-hidden="true" />
          <span>Top 20</span>
        </button>

        <button
          type="button"
          onClick={() => jumpTo('Top 50 Clearance')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            selectedCategory === 'Top 50 Clearance'
              ? 'text-[#39FF14]'
              : 'text-neutral-300 hover:text-white'
          }`}
        >
          <Tag className="h-5 w-5" aria-hidden="true" />
          <span>Clearance</span>
        </button>

        <button
          type="button"
          onClick={() => jumpTo('Laptops')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            selectedCategory === 'Laptops' || selectedCategory === 'All'
              ? 'text-[#39FF14]'
              : 'text-neutral-300 hover:text-white'
          }`}
        >
          <Laptop className="h-5 w-5" aria-hidden="true" />
          <span>Laptops</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-white transition-colors hover:text-[#39FF14]"
        >
          <span className="relative inline-flex items-center">
            <ShoppingCart className="h-5 w-5 text-[#39FF14]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="font-mono absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#39FF14] px-1 text-[10px] font-bold text-[#050806] tabular-nums">
                {cartCount}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>
      </div>
    </nav>
  );
}
