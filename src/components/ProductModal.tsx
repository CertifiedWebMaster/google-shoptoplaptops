import { useMemo, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  formatMoney,
  getWarrantyOption,
  getWarrantyPrice,
  GRADE_ADJUSTMENTS,
  roundMoney,
  WARRANTY_OPTIONS,
} from '../data/catalog';
import { CosmeticGrade, Product, WarrantyId } from '../types/store';
import { generateDeterministicGtin12 } from '../utils/googleShopping';
import { playPanelClose, playQtyStep, playTabSwitch } from '../utils/soundEffects';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (params: {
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
  }) => void;
}

const GRADES: CosmeticGrade[] = ['Grade A', 'Grade B', 'Grade C', 'Factory New'];

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [grade, setGrade] = useState<CosmeticGrade>(product.defaultGrade);
  const [ram, setRam] = useState(product.ramOptions?.[0]?.label ?? '');
  const [storage, setStorage] = useState(product.storageOptions?.[0]?.label ?? '');
  const [os, setOs] = useState(product.osOptions?.[0]?.label ?? '');
  const [warrantyId, setWarrantyId] = useState<WarrantyId>('1yr');
  const [quantity, setQuantity] = useState(1);

  const baseUnitPrice = useMemo(() => {
    const baseAtGrade =
      grade === product.defaultGrade
        ? product.price
        : roundMoney(
            product.price *
              (GRADE_ADJUSTMENTS[grade].multiplier /
                GRADE_ADJUSTMENTS[product.defaultGrade].multiplier)
          );

    const ramDelta =
      product.ramOptions?.find((opt) => opt.label === ram)?.priceDelta ?? 0;
    const storageDelta =
      product.storageOptions?.find((opt) => opt.label === storage)?.priceDelta ?? 0;
    const osDelta =
      product.osOptions?.find((opt) => opt.label === os)?.priceDelta ?? 0;

    return Math.max(49, roundMoney(baseAtGrade + ramDelta + storageDelta + osDelta));
  }, [grade, os, product, ram, storage]);

  const warrantyPrice = useMemo(
    () => getWarrantyPrice(warrantyId, baseUnitPrice),
    [warrantyId, baseUnitPrice]
  );

  const unitPrice = roundMoney(baseUnitPrice + warrantyPrice);
  const warrantyObj = getWarrantyOption(warrantyId);

  const comparePrice = product.matchedRetailPrice ?? product.msrp;
  const savingsPct = Math.max(
    0,
    Math.round(((comparePrice - baseUnitPrice) / comparePrice) * 100)
  );

  const handleAdd = (openCheckout = false) => {
    const parts = [grade, ram, storage, os].filter(Boolean);
    onAddToCart({
      product,
      quantity,
      baseUnitPrice,
      unitPrice,
      grade,
      ram: ram || undefined,
      storage: storage || undefined,
      os: os || undefined,
      configSummary: parts.join(' · '),
      warrantyId,
      warrantyPrice,
      warrantyLabel: warrantyObj.label,
      openCheckout,
    });
    onClose();
  };

  const handleClose = () => {
    playPanelClose();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#14532D] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#14532D] bg-[#050806] px-6 py-4 text-white">
          <p className="font-mono text-xs text-[#4ADE80]">
            SKU: {product.sku} · {product.brand} · {product.category}
          </p>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close product details"
            className="rounded-md p-1.5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-[#39FF14]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Left column: image & specs */}
          <div className="border-b border-[#D8E2DC] bg-[#F3F6F4] p-6 md:col-span-5 md:border-r md:border-b-0">
            <div className="overflow-hidden rounded-lg bg-[#EAF0EC]">
              <ResilientImage
                src={product.image}
                alt={product.imageAlt}
                category={product.category}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold tracking-wide text-[#2C3A32] uppercase">
                Technical Specifications
              </h3>
              <dl className="mt-3 divide-y divide-[#D8E2DC] border-t border-b border-[#D8E2DC] text-xs">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-4 py-2.5"
                  >
                    <dt className="shrink-0 text-[#5C6F64]">{spec.label}</dt>
                    <dd className="text-right font-medium text-[#070B08]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
                {product.ports && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-[#5C6F64]">Ports</dt>
                    <dd className="text-right font-medium text-[#070B08]">
                      {product.ports}
                    </dd>
                  </div>
                )}
                {product.weight && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-[#5C6F64]">Weight</dt>
                    <dd className="font-mono text-right font-medium text-[#070B08] tabular-nums">
                      {product.weight}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-[#5C6F64]">GTIN-12 (UPC)</dt>
                  <dd className="font-mono text-right font-medium text-[#070B08] tabular-nums">
                    {generateDeterministicGtin12(product.sku)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right column: contiguous purchase configurator */}
          <div className="flex flex-col p-6 md:col-span-7">
            {product.hotTop20 && (
              <p className="mb-1 text-xs font-bold tracking-wide text-[#065F46] uppercase tabular-nums">
                Hot Top 20 · #{product.hotTop20Rank} Best Seller · 25% Off {product.retailSource} Match
              </p>
            )}
            {product.clearanceTop50 &&
              typeof product.goodwillBasePrice === 'number' && (
                <p className="mb-1 text-xs font-bold tracking-wide text-[#065F46] uppercase tabular-nums">
                  Top 50 Clearance · #{product.clearanceRank} · ShopGoodwill.com $
                  {formatMoney(product.goodwillBasePrice)} + 75% Markup
                </p>
              )}
            <h2
              id="product-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[#070B08]"
            >
              {product.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#425249]">
              {product.description}
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-[#D8E2DC] py-4">
              <span className="font-mono text-3xl font-semibold text-[#070B08] tabular-nums">
                ${formatMoney(unitPrice)}
              </span>
              {comparePrice > baseUnitPrice && (
                <span className="font-mono text-sm text-[#5C6F64] line-through tabular-nums">
                  ${formatMoney(comparePrice)} {product.retailSource ?? 'MSRP'}
                </span>
              )}
              {savingsPct > 0 && (
                <span className="text-xs font-bold text-[#065F46] tabular-nums">
                  Save {savingsPct}%
                </span>
              )}
              <span className="ml-auto font-mono text-xs text-[#5C6F64] tabular-nums">
                {product.stockCount} available
              </span>
            </div>

            <div className="mt-5 space-y-5">
              {/* Cosmetic Grade */}
              <div>
                <p className="text-xs font-semibold text-[#070B08]">
                  Cosmetic Condition
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {GRADES.map((g) => {
                    const active = grade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          playTabSwitch();
                          setGrade(g);
                        }}
                        className={`rounded-md border px-2.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#065F46] bg-[#ECFDF5] text-[#065F46]'
                            : 'border-[#C6D5CC] bg-white text-[#2C3A32] hover:border-[#050806]'
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-xs text-[#5C6F64]">
                  {GRADE_ADJUSTMENTS[grade].note}
                </p>
              </div>

              {/* RAM Options */}
              {product.ramOptions && product.ramOptions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#070B08]">Memory (RAM)</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.ramOptions.map((opt) => {
                      const active = ram === opt.label;
                      const delta =
                        opt.priceDelta === 0
                          ? ''
                          : opt.priceDelta > 0
                            ? ` (+$${opt.priceDelta})`
                            : ` (-$${Math.abs(opt.priceDelta)})`;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            playTabSwitch();
                            setRam(opt.label);
                          }}
                          className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors tabular-nums ${
                            active
                              ? 'border-[#065F46] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#C6D5CC] bg-white text-[#2C3A32] hover:border-[#050806]'
                          }`}
                        >
                          {opt.label}
                          {delta}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Storage Options */}
              {product.storageOptions && product.storageOptions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#070B08]">Storage Drive</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.storageOptions.map((opt) => {
                      const active = storage === opt.label;
                      const delta =
                        opt.priceDelta === 0
                          ? ''
                          : opt.priceDelta > 0
                            ? ` (+$${opt.priceDelta})`
                            : ` (-$${Math.abs(opt.priceDelta)})`;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            playTabSwitch();
                            setStorage(opt.label);
                          }}
                          className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors tabular-nums ${
                            active
                              ? 'border-[#065F46] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#C6D5CC] bg-white text-[#2C3A32] hover:border-[#050806]'
                          }`}
                        >
                          {opt.label}
                          {delta}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Operating System */}
              {product.osOptions && product.osOptions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#070B08]">Operating System</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.osOptions.map((opt) => {
                      const active = os === opt.label;
                      const delta =
                        opt.priceDelta === 0
                          ? ''
                          : opt.priceDelta > 0
                            ? ` (+$${opt.priceDelta})`
                            : ` (-$${Math.abs(opt.priceDelta)})`;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            playTabSwitch();
                            setOs(opt.label);
                          }}
                          className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors tabular-nums ${
                            active
                              ? 'border-[#065F46] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#C6D5CC] bg-white text-[#2C3A32] hover:border-[#050806]'
                          }`}
                        >
                          {opt.label}
                          {delta}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Warranty */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-[#070B08]">
                    Hardware Warranty
                  </p>
                  {baseUnitPrice > 500 && (
                    <span className="text-[11px] text-[#5C6F64]">
                      Item over $500 · 2× extended plan rate
                    </span>
                  )}
                </div>
                <div className="mt-2 space-y-2">
                  {WARRANTY_OPTIONS.map((opt) => {
                    const active = warrantyId === opt.id;
                    const price = getWarrantyPrice(opt.id, baseUnitPrice);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playTabSwitch();
                          setWarrantyId(opt.id);
                        }}
                        className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#065F46] bg-[#ECFDF5]'
                            : 'border-[#C6D5CC] bg-white hover:border-[#050806]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#065F46] bg-[#065F46] text-[#39FF14]'
                                : 'border-[#9BB0A3]'
                            }`}
                          >
                            {active && <Check className="h-2.5 w-2.5" />}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-[#070B08]">
                              {opt.label}
                            </p>
                            <p className="text-[11px] text-[#5C6F64]">{opt.summary}</p>
                          </div>
                        </div>
                        <span className="font-mono shrink-0 text-xs font-semibold text-[#070B08] tabular-nums">
                          {price === 0 ? 'Free' : `+$${formatMoney(price)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Buy action bar */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#D8E2DC] pt-5">
              <div className="flex h-11 items-center rounded-md border border-[#C6D5CC] bg-white">
                <button
                  type="button"
                  onClick={() => {
                    playQtyStep(-1);
                    setQuantity((q) => Math.max(1, q - 1));
                  }}
                  aria-label="Decrease quantity"
                  className="flex h-full w-10 items-center justify-center text-[#425249] hover:text-[#070B08]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono w-8 text-center text-sm font-semibold text-[#070B08] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playQtyStep(1);
                    setQuantity((q) => Math.min(product.stockCount, q + 1));
                  }}
                  aria-label="Increase quantity"
                  className="flex h-full w-10 items-center justify-center text-[#425249] hover:text-[#070B08]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="font-display inline-flex h-11 flex-1 items-center justify-center rounded-md bg-[#39FF14] px-5 text-sm font-bold text-[#050806] transition-colors hover:bg-[#2BE00C] tabular-nums"
              >
                Add to Cart — ${formatMoney(unitPrice * quantity)}
              </button>

              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="font-display inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-[#050806] px-5 text-sm font-bold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
