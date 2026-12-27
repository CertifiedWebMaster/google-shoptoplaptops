import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Search, X } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { Product } from '../types/store';
import {
  buildGoogleShoppingTsv,
  buildGoogleShoppingXml,
  normalizeBaseUrl,
  toGoogleShoppingItem,
} from '../utils/googleShopping';
import { playPanelClose, playPromoSuccess, playTabSwitch } from '../utils/soundEffects';

interface GoogleShoppingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProduct: (product: Product) => void;
}

type SegmentFilter =
  | 'All'
  | 'Hot Top 20'
  | 'Top 50 Clearance'
  | 'Retail Match'
  | 'Enterprise Refurb';

export function GoogleShoppingModal({
  isOpen,
  onClose,
  onOpenProduct,
}: GoogleShoppingModalProps) {
  const [segment, setSegment] = useState<SegmentFilter>('All');
  const [query, setQuery] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const origin = useMemo(
    () =>
      typeof window !== 'undefined'
        ? normalizeBaseUrl(window.location.origin)
        : 'https://shoplaptopsonline.com',
    []
  );

  const feedRows = useMemo(
    () =>
      PRODUCTS.map((product) => ({
        product,
        g: toGoogleShoppingItem(product, origin),
      })),
    [origin]
  );

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feedRows.filter(({ g }) => {
      if (segment !== 'All' && g.custom_label_0 !== segment) return false;
      if (!q) return true;
      return (
        g.id.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q) ||
        g.gtin.includes(q) ||
        g.brand.toLowerCase().includes(q)
      );
    });
  }, [feedRows, query, segment]);

  if (!isOpen) return null;

  const xmlFeedUrl = `${origin}/api/feeds/google-shopping.xml`;

  const handleCopyFeedUrl = async () => {
    try {
      await navigator.clipboard.writeText(xmlFeedUrl);
      playPromoSuccess();
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    playPromoSuccess();
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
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
      aria-labelledby="google-shopping-modal-title"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#14532D] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#14532D] bg-[#050806] px-6 py-5 text-white">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#39FF14] uppercase">
              Google Merchant Center &amp; Shopping Ads Feed
            </p>
            <h2
              id="google-shopping-modal-title"
              className="font-display mt-0.5 text-xl font-bold text-white"
            >
              All {PRODUCTS.length} Catalog Products Prepared for Google Shopping
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-neutral-300">
              Every SKU includes GS1-valid GTIN-12, MPN, Google Taxonomy ID, Refurbished/New condition, sale pricing, shipping rules, Schema.org JSON-LD, and Performance Max custom labels.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Google Shopping feed dialog"
            className="shrink-0 rounded-md p-1.5 text-neutral-300 hover:bg-white/10 hover:text-[#39FF14]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Feed Endpoint & One-Click Exports */}
        <div className="border-b border-[#D8E2DC] bg-[#F3F6F4] px-6 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold tracking-wide text-[#425249] uppercase">
                Live Scheduled Fetch Feed URL (RSS 2.0 XML)
              </p>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={xmlFeedUrl}
                  aria-label="Google Merchant Center XML feed URL"
                  className="font-mono h-9 flex-1 rounded-md border border-[#C6D5CC] bg-white px-3 text-xs text-[#070B08]"
                />
                <button
                  type="button"
                  onClick={handleCopyFeedUrl}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[#050806] px-3.5 text-xs font-semibold text-[#39FF14] transition-colors hover:bg-[#064E3B] hover:text-white"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy URL
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:pt-5">
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    'shoplaptopsonline-google-shopping.xml',
                    buildGoogleShoppingXml(PRODUCTS, origin),
                    'application/xml;charset=utf-8'
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#39FF14] px-3.5 text-xs font-bold text-[#050806] hover:bg-[#2BE00C]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download XML
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    'shoplaptopsonline-google-shopping.tsv',
                    buildGoogleShoppingTsv(PRODUCTS, origin),
                    'text/tab-separated-values;charset=utf-8'
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#C6D5CC] bg-white px-3.5 text-xs font-semibold text-[#070B08] hover:border-[#050806]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download TSV
              </button>
              <a
                href="/api/feeds/google-shopping.json"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#C6D5CC] bg-white px-3.5 text-xs font-semibold text-[#070B08] hover:border-[#050806]"
              >
                <span>Content API JSON</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Campaign Filter & Search */}
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  'All',
                  'Hot Top 20',
                  'Top 50 Clearance',
                  'Retail Match',
                  'Enterprise Refurb',
                ] as SegmentFilter[]
              ).map((seg) => {
                const active = segment === seg;
                return (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setSegment(seg);
                    }}
                    className={`h-8 rounded-md px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#050806] text-[#39FF14]'
                        : 'border border-[#C6D5CC] bg-white text-[#2C3A32] hover:border-[#050806]'
                    }`}
                  >
                    {seg}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5C6F64]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by SKU, GTIN, or brand..."
                className="h-8 w-full rounded-md border border-[#C6D5CC] bg-white pr-3 pl-8 text-xs text-[#070B08] focus:border-[#065F46] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Feed Attribute Preview Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[#050806] text-[11px] font-semibold tracking-wide text-white uppercase">
              <tr>
                <th className="px-4 py-2.5 text-[#39FF14]">g:id / MPN</th>
                <th className="px-4 py-2.5">g:title</th>
                <th className="px-4 py-2.5">g:gtin (UPC-A)</th>
                <th className="px-4 py-2.5">g:condition</th>
                <th className="px-4 py-2.5">g:price / sale_price</th>
                <th className="px-4 py-2.5">Taxonomy &amp; Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8E2DC] bg-white">
              {filteredRows.map(({ product, g }) => (
                <tr key={g.id} className="hover:bg-[#F3F6F4]">
                  <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#070B08]">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(product);
                      }}
                      className="text-left text-[#065F46] hover:underline"
                    >
                      {g.id}
                    </button>
                  </td>
                  <td className="max-w-xs px-4 py-2.5 text-[#070B08]">
                    <p className="line-clamp-1 font-medium">{product.name}</p>
                    <p className="text-[11px] text-[#5C6F64]">
                      {g.brand} · {g.availability} · {g.shipping}
                    </p>
                  </td>
                  <td className="font-mono px-4 py-2.5 text-[11px] text-[#2C3A32] tabular-nums">
                    {g.gtin}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-[#2C3A32] capitalize">
                    {g.condition}
                  </td>
                  <td className="font-mono px-4 py-2.5 tabular-nums">
                    {g.sale_price ? (
                      <div>
                        <span className="font-bold text-[#065F46]">
                          {g.sale_price}
                        </span>
                        <span className="ml-1.5 text-[10px] text-[#5C6F64] line-through">
                          {g.price}
                        </span>
                      </div>
                    ) : (
                      <span className="font-semibold text-[#070B08]">
                        {g.price}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-[11px] text-[#425249]">
                    <span className="font-mono font-semibold text-[#070B08]">
                      #{g.google_product_category}
                    </span>{' '}
                    · {g.custom_label_0} ({g.custom_label_1})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D8E2DC] bg-[#F3F6F4] px-6 py-3 text-[11px] text-[#425249]">
          <span>
            Showing {filteredRows.length} of {PRODUCTS.length} Merchant Center ready SKUs · Schema.org JSON-LD &amp; GA4/Google Ads e-commerce events active
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="h-8 rounded-md bg-[#050806] px-4 text-xs font-semibold text-[#39FF14] hover:bg-[#064E3B] hover:text-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
