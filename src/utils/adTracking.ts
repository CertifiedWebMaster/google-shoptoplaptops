import { CartItem, OrderRecord, Product } from '../types/store';
import { getCampaignSegmentLabel } from './googleShopping';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

function pushAdEvent(eventName: string, payload: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: eventName,
      ecommerce: payload,
    });
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
  } catch {
    // Ignore analytics errors if blocked by browser extensions
  }
}

export function trackViewItem(product: Product): void {
  pushAdEvent('view_item', {
    currency: 'USD',
    value: product.price,
    items: [
      {
        item_id: product.sku,
        item_name: product.name,
        item_brand: product.brand,
        item_category: product.category,
        item_list_name: getCampaignSegmentLabel(product),
        price: product.price,
        quantity: 1,
      },
    ],
  });
}

export function trackAddToCart(item: {
  sku: string;
  name: string;
  brand: string;
  category?: string;
  unitPrice: number;
  quantity: number;
  variant?: string;
}): void {
  pushAdEvent('add_to_cart', {
    currency: 'USD',
    value: Number((item.unitPrice * item.quantity).toFixed(2)),
    items: [
      {
        item_id: item.sku,
        item_name: item.name,
        item_brand: item.brand,
        item_category: item.category ?? 'IT Hardware',
        item_variant: item.variant,
        price: item.unitPrice,
        quantity: item.quantity,
      },
    ],
  });
}

export function trackBeginCheckout(
  items: CartItem[],
  total: number,
  coupon?: string
): void {
  pushAdEvent('begin_checkout', {
    currency: 'USD',
    value: total,
    ...(coupon ? { coupon } : {}),
    items: items.map((item) => ({
      item_id: item.sku,
      item_name: item.name,
      item_brand: item.brand,
      item_variant: `${item.configSummary} · ${item.warrantyLabel}`,
      price: item.unitPrice,
      quantity: item.quantity,
    })),
  });
}

export function trackPurchase(order: OrderRecord, coupon?: string): void {
  pushAdEvent('purchase', {
    transaction_id: order.orderNumber,
    currency: 'USD',
    value: order.total,
    tax: order.tax,
    shipping: order.shipping,
    ...(coupon ? { coupon } : {}),
    items: order.items.map((item) => ({
      item_id: item.sku,
      item_name: item.name,
      item_brand: item.brand,
      item_variant: `${item.configSummary} · ${item.warrantyLabel}`,
      price: item.unitPrice,
      quantity: item.quantity,
    })),
  });
}
