import { useEffect, useState } from 'react';
import { AndroidAppModal } from './components/AndroidAppModal';
import { BulkQuoteModal } from './components/BulkQuoteModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { GoogleShoppingModal } from './components/GoogleShoppingModal';
import { GoogleShoppingSchema } from './components/GoogleShoppingSchema';
import { GradingAndWholesale } from './components/GradingAndWholesale';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InfoModal } from './components/InfoModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import {
  getWarrantyOption,
  getWarrantyPrice,
  PRODUCTS,
  roundMoney,
} from './data/catalog';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  CartItem,
  CatalogFilter,
  CosmeticGrade,
  InfoModalType,
  OrderRecord,
  Product,
  QuoteRequest,
  WarrantyId,
} from './types/store';
import {
  trackAddToCart,
  trackPurchase,
  trackViewItem,
} from './utils/adTracking';
import {
  isSoundMuted,
  playAddToCart,
  playButtonClick,
  playOrderConfirmed,
  playPanelOpen,
  playQtyStep,
  playRemove,
  playTabSwitch,
  setSoundMuted,
} from './utils/soundEffects';

const STORAGE_CART = 'shoplaptopsonline_cart_v1';
const STORAGE_ORDERS = 'shoplaptopsonline_orders_v1';
const STORAGE_QUOTES = 'shoplaptopsonline_quotes_v1';

interface ToastState {
  message: string;
  showCheckoutAction?: boolean;
}

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeCart(items: CartItem[]): CartItem[] {
  return items.map((item) => {
    const baseUnitPrice =
      typeof item.baseUnitPrice === 'number'
        ? item.baseUnitPrice
        : item.unitPrice;
    const warrantyId: WarrantyId =
      item.warrantyId === '2yr' || item.warrantyId === '5yr'
        ? item.warrantyId
        : '1yr';
    const warrantyPrice = getWarrantyPrice(warrantyId, baseUnitPrice);
    const warrantyOption = getWarrantyOption(warrantyId);
    return {
      ...item,
      baseUnitPrice,
      warrantyId,
      warrantyPrice,
      warrantyLabel: warrantyOption.label,
      unitPrice: roundMoney(baseUnitPrice + warrantyPrice),
    };
  });
}

export default function App() {
  const [selectedCategory, setSelectedCategory] =
    useState<CatalogFilter>('Hot Top 20');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>(() =>
    normalizeCart(loadStorage<CartItem[]>(STORAGE_CART, []))
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStorage<OrderRecord[]>(STORAGE_ORDERS, [])
  );
  const [quotes, setQuotes] = useState<QuoteRequest[]>(() =>
    loadStorage<QuoteRequest[]>(STORAGE_QUOTES, [])
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<
    'cart' | 'checkout' | 'confirmed'
  >('cart');
  const [stripeVerifiedOrder, setStripeVerifiedOrder] =
    useState<OrderRecord | null>(null);
  const [wholesaleOpen, setWholesaleOpen] = useState(false);
  const [googleShoppingOpen, setGoogleShoppingOpen] = useState(false);
  const [androidModalOpen, setAndroidModalOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [soundMuted, setSoundMutedState] = useState<boolean>(() =>
    isSoundMuted()
  );

  const pwaInstall = usePWAInstall();

  // Global tactile click & filter change sounds
  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a');
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled) return;
      playButtonClick();
    };

    const handleGlobalChange = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target && target.tagName === 'SELECT') {
        playTabSwitch();
      }
    };

    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('change', handleGlobalChange);
    return () => {
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('change', handleGlobalChange);
    };
  }, []);

  // Handle Android launcher shortcuts (?category=..., ?action=wholesale), Google Shopping (?sku=...), and Stripe Checkout returns
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const catParam = params.get('category');
    if (catParam === 'hot-top-20') {
      setSelectedCategory('Hot Top 20');
    } else if (catParam === 'clearance') {
      setSelectedCategory('Top 50 Clearance');
    }

    if (params.get('action') === 'wholesale') {
      setWholesaleOpen(true);
    }

    const skuParam = params.get('sku');
    if (skuParam) {
      const match = PRODUCTS.find(
        (p) => p.sku.toLowerCase() === skuParam.trim().toLowerCase()
      );
      if (match) {
        setActiveProduct(match);
        trackViewItem(match);
      }
    }

    const checkoutState = params.get('checkout');
    const sessionId = params.get('session_id');

    if (checkoutState === 'cancelled') {
      setCartInitialStep('checkout');
      setCartOpen(true);
      setToast({
        message: 'Stripe checkout cancelled — your cart items are still saved.',
      });
      window.history.replaceState({}, '', window.location.pathname);
    } else if (checkoutState === 'success' && sessionId) {
      fetch(
        `/api/stripe/session-status?session_id=${encodeURIComponent(sessionId)}`
      )
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data: {
              sessionId: string;
              paymentStatus: string;
              amountTotal: number;
              customerEmail: string;
              customerName: string;
            } | null
          ) => {
            if (!data || data.paymentStatus !== 'paid') return;
            const currentCart = normalizeCart(
              loadStorage<CartItem[]>(STORAGE_CART, [])
            );
            const verifiedRecord: OrderRecord = {
              orderNumber: `SLO-${data.sessionId.slice(-6).toUpperCase()}`,
              createdAt: new Date().toLocaleString(),
              customerName: data.customerName || 'Verified Stripe Customer',
              email: data.customerEmail || '',
              phone: '',
              address: 'Verified via Stripe Checkout',
              cityStateZip: '',
              paymentMethod: 'stripe_checkout',
              paymentStatus: 'paid',
              stripeSessionId: data.sessionId,
              items: currentCart,
              subtotal: data.amountTotal,
              discount: 0,
              shipping: 0,
              tax: 0,
              total: data.amountTotal,
            };
            playOrderConfirmed();
            trackPurchase(verifiedRecord);
            setOrders((prev) => [verifiedRecord, ...prev]);
            setCart([]);
            setStripeVerifiedOrder(verifiedRecord);
            setCartInitialStep('confirmed');
            setCartOpen(true);
          }
        )
        .catch(() => {
          // Ignore network failures on return check
        })
        .finally(() => {
          window.history.replaceState({}, '', window.location.pathname);
        });
    }
  }, []);

  const showToast = (message: string, showCheckoutAction = false) => {
    setToast({ message, showCheckoutAction });
    window.setTimeout(() => {
      setToast((current) =>
        current && current.message === message ? null : current
      );
    }, showCheckoutAction ? 4200 : 2600);
  };

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setSoundMutedState(nextMuted);
    showToast(
      nextMuted ? 'Storefront sounds muted' : 'Storefront sounds enabled'
    );
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_QUOTES, JSON.stringify(quotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [quotes]);

  const addConfiguredToCart = ({
    product,
    quantity,
    baseUnitPrice,
    unitPrice,
    grade,
    ram,
    storage,
    os,
    configSummary,
    warrantyId,
    warrantyPrice,
    warrantyLabel,
    openCheckout = false,
  }: {
    product: Product;
    quantity: number;
    baseUnitPrice: number;
    unitPrice: number;
    grade: CosmeticGrade;
    ram?: string;
    storage?: string;
    os?: string;
    configSummary: string;
    warrantyId: WarrantyId;
    warrantyPrice: number;
    warrantyLabel: string;
    openCheckout?: boolean;
  }) => {
    const key = `${product.id}|${configSummary}|${warrantyId}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          image: product.image,
          baseUnitPrice,
          unitPrice,
          quantity,
          configSummary,
          grade,
          ram,
          storage,
          os,
          warrantyId,
          warrantyPrice,
          warrantyLabel,
        },
      ];
    });

    trackAddToCart({
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      category: product.category,
      unitPrice,
      quantity,
      variant: `${configSummary} · ${warrantyLabel}`,
    });

    playAddToCart();

    if (openCheckout) {
      setStripeVerifiedOrder(null);
      setCartInitialStep('checkout');
      setCartOpen(true);
    } else {
      showToast(`Added ${product.name} to cart`, true);
    }
  };

  const handleQuickAdd = (product: Product) => {
    const pickDefault = (opts?: { label: string; priceDelta: number }[]) =>
      opts?.find((o) => o.priceDelta === 0) ?? opts?.[0];
    const defaultRam = pickDefault(product.ramOptions)?.label;
    const defaultStorage = pickDefault(product.storageOptions)?.label;
    const defaultOs = pickDefault(product.osOptions)?.label;
    const defaultParts = [
      product.defaultGrade,
      defaultRam,
      defaultStorage,
      defaultOs,
    ].filter(Boolean);

    addConfiguredToCart({
      product,
      quantity: 1,
      baseUnitPrice: product.price,
      unitPrice: product.price,
      grade: product.defaultGrade,
      ram: defaultRam,
      storage: defaultStorage,
      os: defaultOs,
      configSummary: defaultParts.join(' · '),
      warrantyId: '1yr',
      warrantyPrice: 0,
      warrantyLabel: '1-Year Hardware Warranty',
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    playQtyStep(delta);
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleUpdateWarranty = (key: string, warrantyId: WarrantyId) => {
    playTabSwitch();
    setCart((prev) => {
      const target = prev.find((item) => item.key === key);
      if (!target || target.warrantyId === warrantyId) return prev;

      const warrantyOption = getWarrantyOption(warrantyId);
      const warrantyPrice = getWarrantyPrice(warrantyId, target.baseUnitPrice);
      const unitPrice = roundMoney(target.baseUnitPrice + warrantyPrice);
      const nextKey = `${target.productId}|${target.configSummary}|${warrantyId}`;

      const updatedItem: CartItem = {
        ...target,
        key: nextKey,
        warrantyId,
        warrantyPrice,
        warrantyLabel: warrantyOption.label,
        unitPrice,
      };

      const mergeIndex = prev.findIndex(
        (item) => item.key === nextKey && item.key !== key
      );

      if (mergeIndex !== -1) {
        return prev
          .filter((item) => item.key !== key)
          .map((item) =>
            item.key === nextKey
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          );
      }

      return prev.map((item) => (item.key === key ? updatedItem : item));
    });
  };

  const handleRemoveItem = (key: string) => {
    playRemove();
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    playOrderConfirmed();
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const handleSubmitQuote = (quote: QuoteRequest) => {
    playOrderConfirmed();
    setQuotes((prev) => [quote, ...prev]);
    showToast(`Quote request #${quote.id} submitted`);
  };

  const openCart = (initial: 'cart' | 'checkout' = 'cart') => {
    playPanelOpen();
    setStripeVerifiedOrder(null);
    setCartInitialStep(initial);
    setCartOpen(true);
  };

  const openWholesale = () => {
    playPanelOpen();
    setWholesaleOpen(true);
  };

  const openGoogleShopping = () => {
    playPanelOpen();
    setGoogleShoppingOpen(true);
  };

  const openAndroidModal = () => {
    playPanelOpen();
    setAndroidModalOpen(true);
  };

  const openProduct = (product: Product) => {
    playPanelOpen();
    trackViewItem(product);
    setActiveProduct(product);
  };

  const openInfo = (type: InfoModalType) => {
    if (type) playPanelOpen();
    setInfoModal(type);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F3F6F4] text-[#070B08]">
      <GoogleShoppingSchema activeProduct={activeProduct} />

      <Header
        selectedCategory={selectedCategory}
        cartCount={cartCount}
        onOpenCart={() => openCart('cart')}
        onSelectCategory={setSelectedCategory}
        onOpenWholesale={openWholesale}
      />

      <main>
        <Hero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onShopCatalog={scrollToCatalog}
          onSelectCategory={setSelectedCategory}
          onOpenWholesale={openWholesale}
          onOpenProduct={openProduct}
          onQuickAdd={handleQuickAdd}
          onOpenInfo={openInfo}
          onOpenAndroidModal={openAndroidModal}
          soundMuted={soundMuted}
          onToggleSound={handleToggleSound}
        />

        <ProductCatalog
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickAdd={handleQuickAdd}
          onOpenProduct={openProduct}
        />

        <GradingAndWholesale onOpenWholesale={openWholesale} />
      </main>

      <Footer
        onSelectCategory={setSelectedCategory}
        onOpenWholesale={openWholesale}
        onOpenInfo={openInfo}
        onOpenGoogleShopping={openGoogleShopping}
        onOpenAndroidModal={openAndroidModal}
      />

      <MobileBottomNav
        selectedCategory={selectedCategory}
        cartCount={cartCount}
        onSelectCategory={setSelectedCategory}
        onOpenCart={() => openCart('cart')}
      />

      <OfflineIndicator />

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToCart={addConfiguredToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        initialStep={cartInitialStep}
        externalConfirmedOrder={stripeVerifiedOrder}
        items={cart}
        orders={orders}
        onClose={() => {
          setCartOpen(false);
          setStripeVerifiedOrder(null);
        }}
        onUpdateQty={handleUpdateQty}
        onUpdateWarranty={handleUpdateWarranty}
        onRemove={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onOpenInfo={openInfo}
      />

      <BulkQuoteModal
        isOpen={wholesaleOpen}
        onClose={() => setWholesaleOpen(false)}
        onSubmitQuote={handleSubmitQuote}
      />

      <GoogleShoppingModal
        isOpen={googleShoppingOpen}
        onClose={() => setGoogleShoppingOpen(false)}
        onOpenProduct={openProduct}
      />

      <AndroidAppModal
        isOpen={androidModalOpen}
        isInstallable={pwaInstall.isInstallable}
        isInstalled={pwaInstall.isInstalled}
        isIOS={pwaInstall.isIOS}
        onInstall={pwaInstall.install}
        onClose={() => setAndroidModalOpen(false)}
      />

      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-md border border-[#39FF14] bg-[#050806] px-4 py-2.5 text-xs font-semibold text-white shadow-lg md:bottom-5"
        >
          <span>{toast.message}</span>
          {toast.showCheckoutAction && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                openCart('checkout');
              }}
              className="rounded bg-[#39FF14] px-2.5 py-1 text-[11px] font-bold text-[#050806] transition-colors hover:bg-[#52FF33]"
            >
              Checkout →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
