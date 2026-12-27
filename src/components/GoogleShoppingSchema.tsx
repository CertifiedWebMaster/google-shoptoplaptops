import { useEffect } from 'react';
import { PRODUCTS } from '../data/catalog';
import { Product } from '../types/store';
import { buildProductJsonLd, normalizeBaseUrl } from '../utils/googleShopping';

interface GoogleShoppingSchemaProps {
  activeProduct: Product | null;
}

const SCRIPT_ID_CATALOG = 'shop-laptops-online-catalog-jsonld';
const SCRIPT_ID_PRODUCT = 'shop-laptops-online-active-product-jsonld';

export function GoogleShoppingSchema({ activeProduct }: GoogleShoppingSchemaProps) {
  // Inject catalog-level ItemList JSON-LD and canonical URL on mount
  useEffect(() => {
    const origin = normalizeBaseUrl(window.location.origin);

    // Ensure canonical link and og:url reflect the live storefront origin
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${origin}${window.location.pathname}`;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = `${origin}${window.location.pathname}`;

    // Embed top 30 featured/Hot Top 20/Clearance items as ItemList structured data
    const priorityProducts = PRODUCTS.filter(
      (p) => p.hotTop20 || p.featured || (p.clearanceRank ?? 99) <= 10
    ).slice(0, 30);

    const itemListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Shop Laptops Online (SHOPLAPTOPSONLINE.COM) Featured & Google Shopping Catalog',
      numberOfItems: PRODUCTS.length,
      itemListElement: priorityProducts.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: buildProductJsonLd(product, origin),
      })),
    };

    let script = document.getElementById(SCRIPT_ID_CATALOG) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = SCRIPT_ID_CATALOG;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(itemListSchema);
  }, []);

  // Inject focused single-Product JSON-LD whenever a product modal is opened (supports Google Automatic Item Updates)
  useEffect(() => {
    const existing = document.getElementById(SCRIPT_ID_PRODUCT);
    if (!activeProduct) {
      if (existing) existing.remove();
      return;
    }

    const origin = normalizeBaseUrl(window.location.origin);
    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = SCRIPT_ID_PRODUCT;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildProductJsonLd(activeProduct, origin));

    return () => {
      const node = document.getElementById(SCRIPT_ID_PRODUCT);
      if (node) node.remove();
    };
  }, [activeProduct]);

  return null;
}
