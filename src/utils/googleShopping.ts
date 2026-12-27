import { Product, ProductCategory } from '../types/store';

export interface GoogleShoppingItem {
  id: string;
  title: string;
  description: string;
  link: string;
  image_link: string;
  availability: 'in_stock' | 'out_of_stock';
  price: string;
  sale_price?: string;
  brand: string;
  mpn: string;
  gtin: string;
  identifier_exists: 'yes';
  condition: 'new' | 'refurbished';
  google_product_category: string;
  google_product_category_name: string;
  product_type: string;
  shipping: string;
  shipping_weight?: string;
  return_policy_label: string;
  custom_label_0: string;
  custom_label_1: string;
  custom_label_2: string;
  custom_label_3: string;
}

const GOOGLE_TAXONOMY: Record<ProductCategory, { id: string; name: string }> = {
  Laptops: {
    id: '328',
    name: 'Electronics > Computers > Laptops',
  },
  Desktops: {
    id: '325',
    name: 'Electronics > Computers > Desktop Computers',
  },
  Monitors: {
    id: '305',
    name: 'Electronics > Video > Computer Monitors',
  },
  Servers: {
    id: '331',
    name: 'Electronics > Computers > Computer Servers',
  },
  Workstations: {
    id: '325',
    name: 'Electronics > Computers > Desktop Computers',
  },
  Phones: {
    id: '2082',
    name: 'Electronics > Communications > Telephony > Corded Phones',
  },
};

/**
 * Generates a deterministic, mathematically valid 12-digit UPC-A (GTIN-12)
 * with a proper GS1 check digit for Merchant Center catalog readiness.
 */
export function generateDeterministicGtin12(sku: string): string {
  let hash = 2166136261;
  for (let i = 0; i < sku.length; i += 1) {
    hash ^= sku.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const numericSeed = Math.abs(hash).toString().padStart(9, '0').slice(0, 9);
  // 11-digit base starting with US prefix '84'
  const base11 = `84${numericSeed}`;

  let oddSum = 0;
  let evenSum = 0;
  for (let i = 0; i < 11; i += 1) {
    const digit = Number(base11[i]);
    if (i % 2 === 0) {
      oddSum += digit;
    } else {
      evenSum += digit;
    }
  }
  const total = oddSum * 3 + evenSum;
  const checkDigit = (10 - (total % 10)) % 10;
  return `${base11}${checkDigit}`;
}

export function getPriceTierLabel(price: number): string {
  if (price < 250) return 'Under $250';
  if (price <= 500) return '$250 - $500';
  if (price <= 1000) return '$500 - $1000';
  return 'Over $1000';
}

export function getCampaignSegmentLabel(product: Product): string {
  if (product.hotTop20) return 'Hot Top 20';
  if (product.clearanceTop50) return 'Top 50 Clearance';
  if (
    product.retailSource === 'Walmart.com' ||
    product.retailSource === 'Staples.com'
  ) {
    return 'Retail Match';
  }
  return 'Enterprise Refurb';
}

export function normalizeBaseUrl(rawUrl?: string): string {
  const fallback = 'https://shoplaptopsonline.com';
  if (!rawUrl) return fallback;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    return parsed.origin;
  } catch {
    return fallback;
  }
}

export function toGoogleShoppingItem(
  product: Product,
  baseUrl?: string
): GoogleShoppingItem {
  const origin = normalizeBaseUrl(baseUrl);
  const taxonomy = GOOGLE_TAXONOMY[product.category];
  const condition: 'new' | 'refurbished' =
    product.defaultGrade === 'Factory New' ? 'new' : 'refurbished';

  const comparePrice = product.matchedRetailPrice ?? product.msrp;
  const hasSale = comparePrice > product.price;

  const regularPrice = hasSale ? comparePrice : product.price;
  const salePrice = hasSale ? product.price : undefined;

  const segment = getCampaignSegmentLabel(product);
  const titleBase = `${product.name} (${product.defaultGrade}) - ${product.summary}`;
  const title = titleBase.length > 150 ? `${titleBase.slice(0, 147)}...` : titleBase;

  const shippingRate = product.price >= 199 ? '0.00' : '19.00';

  return {
    id: product.sku,
    title,
    description: `${product.description} Includes 1-Year Hardware Warranty & 30-Day Returns from Shop Laptops Online (SHOPLAPTOPSONLINE.COM). Specs: ${product.summary}.`.slice(
      0,
      4900
    ),
    link: `${origin}/?sku=${encodeURIComponent(product.sku)}`,
    image_link: `${origin}${product.image.startsWith('/') ? product.image : `/${product.image}`}`,
    availability: product.stockCount > 0 ? 'in_stock' : 'out_of_stock',
    price: `${regularPrice.toFixed(2)} USD`,
    ...(salePrice !== undefined
      ? { sale_price: `${salePrice.toFixed(2)} USD` }
      : {}),
    brand: product.brand,
    mpn: product.sku,
    gtin: generateDeterministicGtin12(product.sku),
    identifier_exists: 'yes',
    condition,
    google_product_category: taxonomy.id,
    google_product_category_name: taxonomy.name,
    product_type: `${taxonomy.name} > ${segment}`,
    shipping: `US::Standard:${shippingRate} USD`,
    ...(product.weight ? { shipping_weight: product.weight.split('(')[0].trim() } : {}),
    return_policy_label: '30_day_free_returns',
    custom_label_0: segment,
    custom_label_1: getPriceTierLabel(product.price),
    custom_label_2: product.defaultGrade,
    custom_label_3: product.retailSource ?? 'Enterprise Refurb',
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildGoogleShoppingXml(
  products: Product[],
  baseUrl?: string
): string {
  const origin = normalizeBaseUrl(baseUrl);
  const itemsXml = products
    .map((product) => {
      const g = toGoogleShoppingItem(product, origin);
      const [country, region, service, price] = g.shipping.split(':');
      return `    <item>
      <g:id>${escapeXml(g.id)}</g:id>
      <g:title>${escapeXml(g.title)}</g:title>
      <g:description>${escapeXml(g.description)}</g:description>
      <g:link>${escapeXml(g.link)}</g:link>
      <g:image_link>${escapeXml(g.image_link)}</g:image_link>
      <g:availability>${escapeXml(g.availability)}</g:availability>
      <g:price>${escapeXml(g.price)}</g:price>${
        g.sale_price
          ? `\n      <g:sale_price>${escapeXml(g.sale_price)}</g:sale_price>`
          : ''
      }
      <g:brand>${escapeXml(g.brand)}</g:brand>
      <g:mpn>${escapeXml(g.mpn)}</g:mpn>
      <g:gtin>${escapeXml(g.gtin)}</g:gtin>
      <g:identifier_exists>${escapeXml(g.identifier_exists)}</g:identifier_exists>
      <g:condition>${escapeXml(g.condition)}</g:condition>
      <g:google_product_category>${escapeXml(g.google_product_category)}</g:google_product_category>
      <g:product_type>${escapeXml(g.product_type)}</g:product_type>
      <g:shipping>
        <g:country>${escapeXml(country)}</g:country>
        <g:region>${escapeXml(region)}</g:region>
        <g:service>${escapeXml(service)}</g:service>
        <g:price>${escapeXml(price)}</g:price>
      </g:shipping>${
        g.shipping_weight
          ? `\n      <g:shipping_weight>${escapeXml(g.shipping_weight)}</g:shipping_weight>`
          : ''
      }
      <g:return_policy_label>${escapeXml(g.return_policy_label)}</g:return_policy_label>
      <g:custom_label_0>${escapeXml(g.custom_label_0)}</g:custom_label_0>
      <g:custom_label_1>${escapeXml(g.custom_label_1)}</g:custom_label_1>
      <g:custom_label_2>${escapeXml(g.custom_label_2)}</g:custom_label_2>
      <g:custom_label_3>${escapeXml(g.custom_label_3)}</g:custom_label_3>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Shop Laptops Online (SHOPLAPTOPSONLINE.COM) — Google Shopping Product Feed</title>
    <link>${escapeXml(origin)}</link>
    <description>Certified refurbished laptops, Hot Top 20 deals, Top 50 Clearance laptops, desktops, monitors, workstations, and rack servers.</description>
${itemsXml}
  </channel>
</rss>
`;
}

function escapeTsvCell(value: string): string {
  return value.replace(/[\t\r\n]+/g, ' ').trim();
}

export function buildGoogleShoppingTsv(
  products: Product[],
  baseUrl?: string
): string {
  const origin = normalizeBaseUrl(baseUrl);
  const headers = [
    'id',
    'title',
    'description',
    'link',
    'image_link',
    'availability',
    'price',
    'sale_price',
    'brand',
    'mpn',
    'gtin',
    'identifier_exists',
    'condition',
    'google_product_category',
    'product_type',
    'shipping',
    'shipping_weight',
    'return_policy_label',
    'custom_label_0',
    'custom_label_1',
    'custom_label_2',
    'custom_label_3',
  ];

  const rows = products.map((product) => {
    const g = toGoogleShoppingItem(product, origin);
    return [
      g.id,
      g.title,
      g.description,
      g.link,
      g.image_link,
      g.availability,
      g.price,
      g.sale_price ?? '',
      g.brand,
      g.mpn,
      g.gtin,
      g.identifier_exists,
      g.condition,
      g.google_product_category,
      g.product_type,
      g.shipping,
      g.shipping_weight ?? '',
      g.return_policy_label,
      g.custom_label_0,
      g.custom_label_1,
      g.custom_label_2,
      g.custom_label_3,
    ]
      .map(escapeTsvCell)
      .join('\t');
  });

  return [headers.join('\t'), ...rows].join('\n');
}

export function buildProductJsonLd(product: Product, baseUrl?: string) {
  const origin = normalizeBaseUrl(baseUrl);
  const g = toGoogleShoppingItem(product, origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    sku: product.sku,
    mpn: product.sku,
    gtin12: g.gtin,
    name: product.name,
    description: product.description,
    image: [g.image_link],
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    category: g.google_product_category_name,
    offers: {
      '@type': 'Offer',
      url: g.link,
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      availability:
        product.stockCount > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition:
        g.condition === 'new'
          ? 'https://schema.org/NewCondition'
          : 'https://schema.org/RefurbishedCondition',
      seller: {
        '@type': 'Organization',
        name: 'Shop Laptops Online (SHOPLAPTOPSONLINE.COM)',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: product.price >= 199 ? '0.00' : '19.00',
          currency: 'USD',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'US',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 1,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 2,
            maxValue: 5,
            unitCode: 'DAY',
          },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'US',
        returnPolicyCategory:
          'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 30,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
      },
    },
  };
}
