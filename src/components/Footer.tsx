import { CatalogFilter, InfoModalType } from '../types/store';

interface FooterProps {
  onSelectCategory: (category: CatalogFilter) => void;
  onOpenWholesale: () => void;
  onOpenInfo: (type: InfoModalType) => void;
  onOpenGoogleShopping: () => void;
  onOpenAndroidModal: () => void;
}

export function Footer({
  onSelectCategory,
  onOpenWholesale,
  onOpenInfo,
  onOpenGoogleShopping,
  onOpenAndroidModal,
}: FooterProps) {
  const jumpToCategory = (category: CatalogFilter) => {
    onSelectCategory(category);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t-2 border-[#39FF14] bg-[#050806] pb-20 text-neutral-300 md:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-display text-lg font-bold tracking-tight text-white">
              SHOP LAPTOPS <span className="text-[#39FF14]">ONLINE</span>
            </p>
            <p className="mt-1 font-mono text-xs text-[#4ADE80]">
              SHOPLAPTOPSONLINE.COM
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-neutral-400">
              Certified refurbished laptops, enterprise desktops, IPS displays, and data center hardware shipped nationwide from Jacksonville, Florida.
            </p>
            <div className="mt-5 space-y-1 text-xs text-neutral-300">
              <p>Shop Laptops Online LLC · 4800 Baymeadows Rd, Suite 210, Jacksonville, FL 32217</p>
              <p className="font-mono tabular-nums">Sales &amp; Support: 1-800-555-0194</p>
              <p>Support Email: support@shoplaptopsonline.com</p>
              <p className="text-neutral-400">Mon–Fri, 8:30 AM – 6:00 PM EST</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Categories
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {(
                  [
                    'Hot Top 20',
                    'Top 50 Clearance',
                    'Laptops',
                    'Desktops',
                    'Monitors',
                    'Servers',
                    'Workstations',
                    'Phones',
                  ] as CatalogFilter[]
                ).map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => jumpToCategory(cat)}
                      className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Business &amp; Mobile
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={onOpenAndroidModal}
                    className="font-semibold text-[#39FF14] transition-colors hover:text-white"
                  >
                    Android App &amp; APK Setup
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenWholesale}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    Volume Quote Desk
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenGoogleShopping}
                    className="font-medium text-[#4ADE80] transition-colors hover:text-white"
                  >
                    Google Shopping Feed &amp; Ads
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenWholesale}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    Schools &amp; Government
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('certification')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    Data Destruction (NIST)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('about')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    About Us
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Policies &amp; Compliance
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('warranty')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    1-Year Hardware Warranty
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('returns')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    30-Day Returns &amp; Refunds
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('privacy')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    Privacy &amp; PCI Security
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('terms')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo('grading')}
                    className="text-neutral-400 transition-colors hover:text-[#39FF14]"
                  >
                    Cosmetic Grading Guide
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#14532D] pt-6 text-xs text-neutral-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Shop Laptops Online LLC · SHOPLAPTOPSONLINE.COM. All rights reserved.</p>
          <p>
            Stripe Secured (PCI-DSS SAQ A) · Visa · Mastercard · Amex · Discover · Apple Pay · Google Pay · USD
          </p>
        </div>
      </div>
    </footer>
  );
}
