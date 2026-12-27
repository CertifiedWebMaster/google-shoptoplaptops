import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Lock,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatMoney,
  getWarrantyPrice,
  roundMoney,
  WARRANTY_OPTIONS,
} from '../data/catalog';
import {
  CartItem,
  InfoModalType,
  OrderRecord,
  WarrantyId,
} from '../types/store';
import { trackBeginCheckout, trackPurchase } from '../utils/adTracking';
import {
  playCheckoutStart,
  playError,
  playOrderConfirmed,
  playPanelClose,
  playPromoSuccess,
  playTabSwitch,
} from '../utils/soundEffects';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  initialStep?: 'cart' | 'checkout' | 'confirmed';
  externalConfirmedOrder?: OrderRecord | null;
  items: CartItem[];
  orders: OrderRecord[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onUpdateWarranty: (key: string, warrantyId: WarrantyId) => void;
  onRemove: (key: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onOpenInfo: (type: InfoModalType) => void;
}

interface CheckoutProfile {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  cityStateZip: string;
  poNumber: string;
}

interface StripeStatusResponse {
  configured: boolean;
  mode: 'live' | 'test' | 'unconfigured';
  statementDescriptor?: string;
}

const FREE_SHIPPING_THRESHOLD = 199;
const STORAGE_PROFILE = 'shoplaptopsonline_checkout_profile_v1';

function loadCheckoutProfile(): CheckoutProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROFILE);
    if (!raw) {
      return {
        customerName: '',
        email: '',
        phone: '',
        address: '',
        cityStateZip: '',
        poNumber: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<CheckoutProfile>;
    return {
      customerName: typeof parsed.customerName === 'string' ? parsed.customerName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
      cityStateZip: typeof parsed.cityStateZip === 'string' ? parsed.cityStateZip : '',
      poNumber: typeof parsed.poNumber === 'string' ? parsed.poNumber : '',
    };
  } catch {
    return {
      customerName: '',
      email: '',
      phone: '',
      address: '',
      cityStateZip: '',
      poNumber: '',
    };
  }
}

export function CartDrawer({
  isOpen,
  initialStep = 'cart',
  externalConfirmedOrder = null,
  items,
  orders,
  onClose,
  onUpdateQty,
  onUpdateWarranty,
  onRemove,
  onPlaceOrder,
  onOpenInfo,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed' | 'history'>(
    initialStep
  );
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    externalConfirmedOrder
  );

  const [profile, setProfile] = useState<CheckoutProfile>(() => loadCheckoutProfile());
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [stripeStatus, setStripeStatus] = useState<StripeStatusResponse>({
    configured: false,
    mode: 'unconfigured',
  });
  const [stripeSessionUrl, setStripeSessionUrl] = useState<string | null>(null);
  const [stripeSessionId, setStripeSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (externalConfirmedOrder) {
      setConfirmedOrder(externalConfirmedOrder);
      setStep('confirmed');
    } else if (initialStep === 'checkout' && items.length > 0) {
      setStep('checkout');
    } else if (step === 'confirmed' && !confirmedOrder) {
      setStep('cart');
    }
  }, [isOpen, initialStep, externalConfirmedOrder]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch('/api/stripe/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StripeStatusResponse | null) => {
        if (active && data) {
          setStripeStatus(data);
        }
      })
      .catch(() => {
        // Keep safe default state
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  if (!isOpen) return null;

  const promoApplied = Boolean(appliedPromoCode);

  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );
  const warrantyTotal = roundMoney(
    items.reduce((sum, item) => sum + item.warrantyPrice * item.quantity, 0)
  );
  const discount = promoApplied ? roundMoney(subtotal * 0.1) : 0;
  const shipping =
    subtotal === 0 || subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : 19;
  const tax = roundMoney((subtotal - discount) * 0.07);
  const total = roundMoney(subtotal - discount + shipping + tax);
  const shippingGap = Math.max(
    0,
    roundMoney(FREE_SHIPPING_THRESHOLD - (subtotal - discount))
  );

  const updateProfileField = <K extends keyof CheckoutProfile>(
    field: K,
    value: CheckoutProfile[K]
  ) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (stripeSessionUrl) {
      setStripeSessionUrl(null);
      setStripeSessionId(null);
    }
  };

  const applyPromoCode = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (code === 'SHOP10' || code === 'USA10') {
      playPromoSuccess();
      setPromoInput(code);
      setAppliedPromoCode(code);
      setPromoError('');
      setStripeSessionUrl(null);
    } else {
      playError();
      setPromoError('Invalid code. Try SHOP10 for 10% off.');
    }
  };

  const applyPromo = (e: FormEvent) => {
    e.preventDefault();
    applyPromoCode(promoInput);
  };

  const goToCheckoutStep = () => {
    playCheckoutStart();
    setCheckoutError('');
    setStripeSessionUrl(null);
    trackBeginCheckout(items, total, appliedPromoCode ?? undefined);
    setStep('checkout');
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!consentAccepted) {
      playError();
      setCheckoutError(
        'Please review and accept the Terms of Service, Privacy Policy, and 30-Day Return Policy.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            grade: item.grade,
            ram: item.ram,
            storage: item.storage,
            os: item.os,
            warrantyId: item.warrantyId,
          })),
          promoCode: appliedPromoCode ?? '',
          customerEmail: profile.email.trim(),
          customerName: profile.customerName.trim(),
          poNumber: profile.poNumber.trim(),
          consentAccepted: true,
        }),
      });

      const data = (await response.json()) as {
        mode?: string;
        sessionId?: string;
        checkoutUrl?: string;
        error?: string;
        verifiedSummary?: {
          subtotal: number;
          discount: number;
          shipping: number;
          tax: number;
          total: number;
        };
      };

      if (!response.ok) {
        playError();
        setCheckoutError(data.error ?? 'Unable to verify checkout. Please check your details.');
        setSubmitting(false);
        return;
      }

      if (data.checkoutUrl && data.sessionId) {
        playCheckoutStart();
        setStripeSessionUrl(data.checkoutUrl);
        setStripeSessionId(data.sessionId);
        setSubmitting(false);
        return;
      }

      const summary = data.verifiedSummary ?? {
        subtotal,
        discount,
        shipping,
        tax,
        total,
      };

      const orderNumber = `SLO-${Math.floor(4000 + Math.random() * 5999)}`;
      const record: OrderRecord = {
        orderNumber,
        createdAt: new Date().toLocaleString(),
        customerName: profile.customerName.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        cityStateZip: profile.cityStateZip.trim(),
        poNumber: profile.poNumber.trim() || undefined,
        paymentMethod: 'order_reservation',
        paymentStatus: 'pending_stripe_activation',
        consentAcceptedAt: new Date().toISOString(),
        items: [...items],
        subtotal: summary.subtotal,
        discount: summary.discount,
        shipping: summary.shipping,
        tax: summary.tax,
        total: summary.total,
      };

      trackPurchase(record, appliedPromoCode ?? undefined);
      setConfirmedOrder(record);
      onPlaceOrder(record);
      setStep('confirmed');
    } catch {
      playError();
      setCheckoutError(
        'Could not reach the checkout verification server. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    playPanelClose();
    onClose();
    if (step === 'confirmed' || step === 'history') {
      setTimeout(() => {
        setStep('cart');
        setStripeSessionUrl(null);
      }, 200);
    }
  };

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and Stripe checkout"
      onClick={handleClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#14532D] bg-[#050806] px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            {(step === 'checkout' || step === 'history') && (
              <button
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setStep('cart');
                }}
                aria-label="Back to cart"
                className="rounded p-1 text-neutral-300 hover:bg-white/10 hover:text-[#39FF14]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-white">
              {step === 'cart'
                ? `Your Cart (${totalQty})`
                : step === 'checkout'
                  ? 'Secure Checkout'
                  : step === 'history'
                    ? `Order Receipts (${orders.length})`
                    : 'Order Confirmed'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {orders.length > 0 && step === 'cart' && (
              <button
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setStep('history');
                }}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#4ADE80] transition-colors hover:bg-white/10 hover:text-[#39FF14]"
              >
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                Orders ({orders.length})
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close cart"
              className="rounded-md p-1.5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-[#39FF14]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Seamless 3-Step Checkout Progress Bar */}
        {step !== 'history' && (items.length > 0 || step === 'confirmed') && (
          <div className="grid grid-cols-3 border-b border-[#D8E2DC] bg-[#F3F6F4] px-6 py-2.5 text-[11px] font-semibold">
            <button
              type="button"
              disabled={step === 'confirmed'}
              onClick={() => {
                if (step === 'checkout') {
                  playTabSwitch();
                  setStep('cart');
                }
              }}
              className={`text-left ${
                step === 'cart'
                  ? 'text-[#065F46]'
                  : step === 'checkout'
                    ? 'text-[#070B08] hover:text-[#065F46]'
                    : 'text-[#5C6F64]'
              }`}
            >
              1. Cart &amp; Plans
            </button>
            <span
              className={`text-center ${
                step === 'checkout'
                  ? 'text-[#065F46]'
                  : step === 'confirmed'
                    ? 'text-[#070B08]'
                    : 'text-[#8FA397]'
              }`}
            >
              2. Shipping &amp; Stripe
            </span>
            <span
              className={`text-right ${
                step === 'confirmed' ? 'text-[#065F46]' : 'text-[#8FA397]'
              }`}
            >
              3. Confirmed
            </span>
          </div>
        )}

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="border-b border-[#D8E2DC] bg-[#F3F6F4] px-6 py-3">
                <p className="text-xs font-medium text-[#2C3A32]">
                  {shippingGap === 0
                    ? 'Your order qualifies for free US ground shipping.'
                    : `Add $${formatMoney(shippingGap)} more for free US ground shipping.`}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#D8E2DC]">
                  <div
                    className="h-full bg-[#065F46] transition-all duration-200"
                    style={{
                      width: `${Math.min(
                        100,
                        ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="font-display text-base font-semibold text-[#070B08]">
                    Your cart is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#5C6F64]">
                    Browse Hot Top 20 deals, Top 50 Clearance laptops, desktops, monitors, and rack servers to start an order.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="h-10 rounded-md bg-[#39FF14] px-5 text-xs font-bold text-[#050806] hover:bg-[#2BE00C]"
                    >
                      Continue Shopping
                    </button>
                    {orders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          playTabSwitch();
                          setStep('history');
                        }}
                        className="h-10 rounded-md border border-[#C6D5CC] bg-white px-4 text-xs font-semibold text-[#070B08] hover:border-[#050806]"
                      >
                        View Past Orders ({orders.length})
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#D8E2DC]">
                  {items.map((item) => (
                    <li key={item.key} className="py-4">
                      <div className="flex gap-4">
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded bg-[#EAF0EC]">
                          <ResilientImage
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-sm font-semibold text-[#070B08]">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemove(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="shrink-0 p-0.5 text-[#8FA397] transition-colors hover:text-[#065F46]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#5C6F64]">
                            {item.configSummary}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="flex h-8 items-center rounded border border-[#C6D5CC] bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-full w-8 items-center justify-center text-[#425249] hover:text-[#070B08]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono w-6 text-center text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="flex h-full w-8 items-center justify-center text-[#425249] hover:text-[#070B08]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono text-sm font-semibold text-[#070B08] tabular-nums">
                              ${formatMoney(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Seamless Inline Warranty Selector right inside Cart */}
                      <div className="mt-3 grid grid-cols-3 gap-1.5">
                        {WARRANTY_OPTIONS.map((opt) => {
                          const active = item.warrantyId === opt.id;
                          const planPrice = getWarrantyPrice(
                            opt.id,
                            item.baseUnitPrice
                          );
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onUpdateWarranty(item.key, opt.id)}
                              className={`flex items-center justify-between rounded border px-2 py-1.5 text-[11px] transition-colors ${
                                active
                                  ? 'border-[#065F46] bg-[#ECFDF5] font-semibold text-[#065F46]'
                                  : 'border-[#D8E2DC] bg-[#F3F6F4] text-[#425249] hover:border-[#050806]'
                              }`}
                            >
                              <span>{opt.shortLabel}</span>
                              <span className="font-mono tabular-nums">
                                {planPrice === 0
                                  ? 'Free'
                                  : `+$${formatMoney(planPrice)}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#D8E2DC] bg-[#F3F6F4] px-6 py-5">
                <form onSubmit={applyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (SHOP10)"
                    aria-label="Promo code"
                    className="h-10 flex-1 rounded-md border border-[#C6D5CC] bg-white px-3 text-xs text-[#070B08] placeholder:text-[#5C6F64] focus:border-[#065F46] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 shrink-0 rounded-md border border-[#050806] bg-[#050806] px-3.5 text-xs font-semibold text-[#39FF14] hover:bg-[#064E3B] hover:text-white"
                  >
                    Apply
                  </button>
                </form>

                {!promoApplied && (
                  <button
                    type="button"
                    onClick={() => applyPromoCode('SHOP10')}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#065F46] hover:underline"
                  >
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    Tap to apply code SHOP10 for 10% off
                  </button>
                )}

                {promoError && (
                  <p className="mt-1.5 text-[11px] font-medium text-red-700">{promoError}</p>
                )}
                {promoApplied && (
                  <p className="mt-1.5 text-[11px] font-semibold text-[#065F46]">
                    Code {appliedPromoCode} applied — 10% off subtotal
                  </p>
                )}

                <dl className="mt-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#425249]">
                    <dt>Subtotal</dt>
                    <dd className="font-mono tabular-nums">
                      ${formatMoney(subtotal)}
                    </dd>
                  </div>
                  {warrantyTotal > 0 && (
                    <div className="flex justify-between text-[#425249]">
                      <dt>Includes Extended Warranties</dt>
                      <dd className="font-mono tabular-nums">
                        ${formatMoney(warrantyTotal)}
                      </dd>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="flex justify-between font-semibold text-[#065F46]">
                      <dt>Promo Discount ({appliedPromoCode})</dt>
                      <dd className="font-mono tabular-nums">
                        -${formatMoney(discount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between text-[#425249]">
                    <dt>US Ground Shipping</dt>
                    <dd className="font-mono tabular-nums">
                      {shipping === 0 ? 'Free' : `$${formatMoney(shipping)}`}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#425249]">
                    <dt>Estimated Tax (7%)</dt>
                    <dd className="font-mono tabular-nums">${formatMoney(tax)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[#D8E2DC] pt-2.5 text-sm font-bold text-[#070B08]">
                    <dt>Estimated Total (USD)</dt>
                    <dd className="font-mono tabular-nums">
                      ${formatMoney(total)}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={goToCheckoutStep}
                  className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#39FF14] text-sm font-bold text-[#050806] transition-colors hover:bg-[#2BE00C]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Continue to Secure Checkout
                </button>
                <p className="mt-2 text-center text-[11px] text-[#5C6F64]">
                  PCI-DSS compliant checkout via Stripe · Visa · Mastercard · Amex · Apple Pay · Google Pay
                </p>
              </div>
            )}
          </>
        )}

        {/* STEP 2: STRIPE-COMPLIANT CHECKOUT */}
        {step === 'checkout' && (
          <form
            onSubmit={handleCheckoutSubmit}
            className="flex flex-1 flex-col overflow-y-auto"
          >
            <div className="flex-1 space-y-5 px-6 py-5">
              {/* Protection Plan Quick Summary */}
              <div className="rounded-lg border border-[#D8E2DC] bg-[#F3F6F4] p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
                  <h3 className="text-xs font-bold tracking-wide text-[#070B08] uppercase">
                    Hardware Protection Plans
                  </h3>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#425249]">
                  1 Year is free. 2 Years ($29.99) &amp; 5 Years ($49.99) double for units priced over $500.
                </p>

                <div className="mt-3 space-y-2.5">
                  {items.map((item) => {
                    const over500 = item.baseUnitPrice > 500;
                    return (
                      <div
                        key={item.key}
                        className="rounded-md border border-[#D8E2DC] bg-white p-3"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-[#070B08]">
                            {item.quantity}× {item.name}
                          </p>
                          <span className="font-mono shrink-0 text-[11px] text-[#5C6F64] tabular-nums">
                            ${formatMoney(item.baseUnitPrice)}/ea
                            {over500 ? ' (2× rate)' : ''}
                          </span>
                        </div>

                        <div className="mt-2 grid grid-cols-3 gap-1.5">
                          {WARRANTY_OPTIONS.map((opt) => {
                            const active = item.warrantyId === opt.id;
                            const planPrice = getWarrantyPrice(
                              opt.id,
                              item.baseUnitPrice
                            );
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  onUpdateWarranty(item.key, opt.id);
                                  setStripeSessionUrl(null);
                                }}
                                className={`flex flex-col items-center rounded border px-2 py-1.5 text-center transition-colors ${
                                  active
                                    ? 'border-[#065F46] bg-[#ECFDF5] text-[#065F46]'
                                    : 'border-[#C6D5CC] bg-white text-[#2C3A32] hover:border-[#050806]'
                                }`}
                              >
                                <span className="text-[11px] font-bold">
                                  {opt.shortLabel}
                                </span>
                                <span className="font-mono text-[10px] tabular-nums">
                                  {planPrice === 0
                                    ? 'Free'
                                    : `+$${formatMoney(planPrice)}`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Contact & Shipping Details */}
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold tracking-wide text-[#070B08] uppercase">
                  Shipping &amp; Contact Information
                </h3>

                <div>
                  <label
                    htmlFor="co-name"
                    className="block text-xs font-semibold text-[#070B08]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="co-name"
                    required
                    autoComplete="name"
                    value={profile.customerName}
                    onChange={(e) =>
                      updateProfileField('customerName', e.target.value)
                    }
                    placeholder="Jordan Miller"
                    className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="co-email"
                      className="block text-xs font-semibold text-[#070B08]"
                    >
                      Email for Receipt *
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={profile.email}
                      onChange={(e) => updateProfileField('email', e.target.value)}
                      placeholder="name@company.com"
                      className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-xs font-semibold text-[#070B08]"
                    >
                      Phone *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={profile.phone}
                      onChange={(e) => updateProfileField('phone', e.target.value)}
                      placeholder="(555) 234-5678"
                      className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-addr"
                    className="block text-xs font-semibold text-[#070B08]"
                  >
                    Shipping Street Address *
                  </label>
                  <input
                    id="co-addr"
                    required
                    autoComplete="street-address"
                    value={profile.address}
                    onChange={(e) => updateProfileField('address', e.target.value)}
                    placeholder="4800 Baymeadows Rd, Suite 210"
                    className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="co-city"
                      className="block text-xs font-semibold text-[#070B08]"
                    >
                      City, State &amp; ZIP *
                    </label>
                    <input
                      id="co-city"
                      required
                      value={profile.cityStateZip}
                      onChange={(e) =>
                        updateProfileField('cityStateZip', e.target.value)
                      }
                      placeholder="Jacksonville, FL 32217"
                      className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-po"
                      className="block text-xs font-semibold text-[#070B08]"
                    >
                      PO Number (Optional)
                    </label>
                    <input
                      id="co-po"
                      value={profile.poNumber}
                      onChange={(e) =>
                        updateProfileField('poNumber', e.target.value)
                      }
                      placeholder="PO-2026-0084"
                      className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Stripe Payment & PCI-DSS Compliance Panel */}
              <div className="rounded-lg border border-[#D8E2DC] bg-[#F3F6F4] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CreditCard
                      className="h-4 w-4 text-[#065F46]"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-bold tracking-wide text-[#070B08] uppercase">
                      Stripe Hosted Payment (PCI-DSS SAQ A)
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-[#425249]">
                    USD · 3DS / SCA
                  </span>
                </div>

                <p className="mt-1.5 text-[11px] leading-relaxed text-[#425249]">
                  Card numbers and digital wallets are encrypted directly by Stripe — never entered or stored on this site. Statement descriptor:{' '}
                  <span className="font-mono font-semibold text-[#070B08]">
                    SHOPLAPTOPSONLINE
                  </span>
                  .
                </p>

                <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] font-semibold text-[#2C3A32]">
                  <span>Visa</span>
                  <span>·</span>
                  <span>Mastercard</span>
                  <span>·</span>
                  <span>Amex</span>
                  <span>·</span>
                  <span>Discover</span>
                  <span>·</span>
                  <span>Apple Pay</span>
                  <span>·</span>
                  <span>Google Pay</span>
                  <span>·</span>
                  <span>Link</span>
                </div>

                {!stripeStatus.configured && (
                  <p className="mt-2.5 border-t border-[#D8E2DC] pt-2.5 text-[11px] leading-relaxed text-[#5C6F64]">
                    Server pricing verification is active. Live Stripe card capture activates automatically once{' '}
                    <span className="font-mono text-[#070B08]">STRIPE_SECRET_KEY</span>{' '}
                    is configured in project Secrets.
                  </p>
                )}
              </div>

              {/* Stripe Required Policy Consent Checkbox */}
              <label className="flex cursor-pointer items-start gap-2.5 rounded-md border border-[#D8E2DC] bg-white p-3 text-xs leading-relaxed text-[#2C3A32]">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => {
                    setConsentAccepted(e.target.checked);
                    if (e.target.checked) setCheckoutError('');
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#065F46]"
                />
                <span>
                  I agree to Shop Laptops Online LLC&apos;s{' '}
                  <button
                    type="button"
                    onClick={() => onOpenInfo('terms')}
                    className="font-semibold text-[#065F46] underline hover:text-[#042F22]"
                  >
                    Terms of Service
                  </button>
                  ,{' '}
                  <button
                    type="button"
                    onClick={() => onOpenInfo('privacy')}
                    className="font-semibold text-[#065F46] underline hover:text-[#042F22]"
                  >
                    Privacy Policy
                  </button>
                  , and{' '}
                  <button
                    type="button"
                    onClick={() => onOpenInfo('returns')}
                    className="font-semibold text-[#065F46] underline hover:text-[#042F22]"
                  >
                    30-Day Return Policy
                  </button>{' '}
                  (orders ship in 2–5 business days from Jacksonville, FL).
                </span>
              </label>

              {checkoutError && (
                <p
                  role="alert"
                  className="rounded-md border border-red-700 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {checkoutError}
                </p>
              )}

              {/* Ready Stripe Checkout Session Redirect Card */}
              {stripeSessionUrl && (
                <div className="rounded-lg border-2 border-[#065F46] bg-[#ECFDF5] p-4">
                  <p className="text-xs font-bold text-[#070B08]">
                    Stripe Checkout Session Created
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#425249]">
                    All item prices, warranty rates, discounts, shipping, and tax have been verified on our server. Complete payment securely on Stripe&apos;s PCI Level 1 hosted page.
                  </p>
                  {stripeSessionId && (
                    <p className="font-mono mt-1.5 truncate text-[10px] text-[#5C6F64]">
                      Session: {stripeSessionId}
                    </p>
                  )}
                  <a
                    href={stripeSessionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#050806] px-4 text-xs font-bold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
                  >
                    <span>Open Stripe Hosted Payment</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="border-t border-[#D8E2DC] bg-[#F3F6F4] px-6 py-5">
              <dl className="mb-3 space-y-1 text-xs">
                <div className="flex justify-between text-[#425249]">
                  <dt>Items &amp; Warranties</dt>
                  <dd className="font-mono tabular-nums">${formatMoney(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-semibold text-[#065F46]">
                    <dt>Discount ({appliedPromoCode})</dt>
                    <dd className="font-mono tabular-nums">-${formatMoney(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#425249]">
                  <dt>Shipping &amp; Est. Tax</dt>
                  <dd className="font-mono tabular-nums">
                    ${formatMoney(shipping + tax)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#D8E2DC] pt-2 text-sm font-bold text-[#070B08]">
                  <dt>Order Total (USD)</dt>
                  <dd className="font-mono tabular-nums">${formatMoney(total)}</dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#39FF14] text-sm font-bold text-[#050806] transition-colors hover:bg-[#2BE00C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {submitting
                  ? 'Verifying Order Totals...'
                  : stripeStatus.configured
                    ? `Pay $${formatMoney(total)} with Stripe`
                    : `Complete Verified Order — $${formatMoney(total)}`}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CONFIRMATION RECEIPT */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-8">
            <div className="flex flex-col items-center text-center">
              <CheckCircle2 className="h-11 w-11 text-[#065F46]" />
              <h3 className="font-display mt-3 text-xl font-bold text-[#070B08]">
                Order #{confirmedOrder.orderNumber} Confirmed
              </h3>
              <p className="mt-1.5 text-xs text-[#5C6F64]">
                {confirmedOrder.paymentStatus === 'paid'
                  ? 'Paid via Stripe Hosted Checkout · Preparing shipment from Jacksonville, FL'
                  : 'Server-verified order reserved · Live card capture activates once Stripe secret is added'}
              </p>
              {confirmedOrder.stripeSessionId && (
                <p className="font-mono mt-1 text-[11px] text-[#425249]">
                  Stripe Ref: {confirmedOrder.stripeSessionId}
                </p>
              )}
            </div>

            <div className="mt-6 space-y-1.5 border-y border-[#D8E2DC] py-4 text-xs">
              {confirmedOrder.customerName && (
                <p className="font-semibold text-[#070B08]">
                  {confirmedOrder.customerName}
                </p>
              )}
              {confirmedOrder.address && (
                <p className="text-[#425249]">
                  {confirmedOrder.address}
                  {confirmedOrder.cityStateZip
                    ? `, ${confirmedOrder.cityStateZip}`
                    : ''}
                </p>
              )}
              <p className="text-[#425249]">
                {confirmedOrder.email}
                {confirmedOrder.phone ? ` · ${confirmedOrder.phone}` : ''}
              </p>
              {confirmedOrder.poNumber && (
                <p className="font-mono text-[#070B08]">
                  PO: {confirmedOrder.poNumber}
                </p>
              )}
            </div>

            {confirmedOrder.items.length > 0 && (
              <ul className="mt-4 divide-y divide-[#EAF0EC] text-xs">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={item.key}
                    className="flex justify-between gap-3 py-2.5"
                  >
                    <div>
                      <p className="font-medium text-[#070B08]">
                        {item.quantity}× {item.name}
                      </p>
                      <p className="text-[11px] text-[#5C6F64]">
                        {item.configSummary}
                      </p>
                      <p className="text-[11px] font-medium text-[#065F46]">
                        {item.warrantyLabel}
                        {item.warrantyPrice > 0
                          ? ` (+$${formatMoney(item.warrantyPrice)}/ea)`
                          : ' (Free)'}
                      </p>
                    </div>
                    <span className="font-mono shrink-0 font-semibold text-[#070B08] tabular-nums">
                      ${formatMoney(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex justify-between border-t border-[#D8E2DC] pt-3 text-sm font-bold text-[#070B08]">
              <span>
                {confirmedOrder.paymentStatus === 'paid'
                  ? 'Total Paid (USD)'
                  : 'Verified Order Total (USD)'}
              </span>
              <span className="font-mono tabular-nums">
                ${formatMoney(confirmedOrder.total)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-6 h-10 w-full rounded-md bg-[#050806] text-xs font-bold text-[#39FF14] hover:bg-[#064E3B] hover:text-white"
            >
              Return to Storefront
            </button>
          </div>
        )}

        {/* ORDER HISTORY VIEW */}
        {step === 'history' && (
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {orders.length === 0 ? (
              <p className="py-12 text-center text-xs text-[#5C6F64]">
                No completed orders saved on this device yet.
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <button
                    key={order.orderNumber}
                    type="button"
                    onClick={() => {
                      playOrderConfirmed();
                      setConfirmedOrder(order);
                      setStep('confirmed');
                    }}
                    className="w-full rounded-lg border border-[#D8E2DC] bg-white p-4 text-left transition-colors hover:border-[#065F46]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#070B08]">
                        #{order.orderNumber}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#065F46] tabular-nums">
                        ${formatMoney(order.total)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#5C6F64]">
                      {order.createdAt} ·{' '}
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
