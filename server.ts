import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';
import {
  GRADE_ADJUSTMENTS,
  PRODUCTS,
  getWarrantyOption,
  getWarrantyPrice,
  roundMoney,
} from './src/data/catalog.ts';
import { CosmeticGrade, WarrantyId } from './src/types/store.ts';
import {
  buildGoogleShoppingTsv,
  buildGoogleShoppingXml,
  normalizeBaseUrl,
  toGoogleShoppingItem,
} from './src/utils/googleShopping.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const FREE_SHIPPING_THRESHOLD = 199;
const FLAT_SHIPPING_FEE = 19;
const ESTIMATED_TAX_RATE = 0.07;

function getStripeClient(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey || (!secretKey.startsWith('sk_test_') && !secretKey.startsWith('sk_live_'))) {
    return null;
  }
  return new Stripe(secretKey);
}

function getStripeMode(): 'live' | 'test' | 'unconfigured' {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim() ?? '';
  if (secretKey.startsWith('sk_live_')) return 'live';
  if (secretKey.startsWith('sk_test_')) return 'test';
  return 'unconfigured';
}

function resolveAppOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    return normalizeBaseUrl(configured);
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string'
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'http';
  const host = req.get('host');
  if (host) {
    return normalizeBaseUrl(`${proto}://${host}`);
  }
  return 'http://localhost:3000';
}

interface CheckoutItemInput {
  productId: string;
  quantity: number;
  grade?: string;
  ram?: string;
  storage?: string;
  os?: string;
  warrantyId?: string;
}

interface VerifiedLineItem {
  productId: string;
  sku: string;
  name: string;
  grade: CosmeticGrade;
  configSummary: string;
  warrantyId: WarrantyId;
  warrantyLabel: string;
  baseUnitPrice: number;
  warrantyPrice: number;
  unitPrice: number;
  quantity: number;
  image: string;
}

function verifyAndPriceCartItems(rawItems: unknown): {
  items: VerifiedLineItem[];
  error?: string;
} {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { items: [], error: 'Cart must contain at least one item.' };
  }
  if (rawItems.length > 50) {
    return { items: [], error: 'Too many distinct line items in a single checkout.' };
  }

  const verified: VerifiedLineItem[] = [];

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') {
      return { items: [], error: 'Invalid cart item payload.' };
    }
    const input = entry as CheckoutItemInput;
    if (typeof input.productId !== 'string' || !input.productId.trim()) {
      return { items: [], error: 'Missing product identifier.' };
    }

    const product = PRODUCTS.find((p) => p.id === input.productId);
    if (!product) {
      return { items: [], error: `Product not found: ${input.productId}` };
    }

    const quantity = Number(input.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > Math.min(99, product.stockCount)) {
      return {
        items: [],
        error: `Invalid quantity for ${product.name} (available: ${product.stockCount}).`,
      };
    }

    const gradeCandidate =
      typeof input.grade === 'string' && input.grade in GRADE_ADJUSTMENTS
        ? (input.grade as CosmeticGrade)
        : product.defaultGrade;

    const baseAtGrade =
      gradeCandidate === product.defaultGrade
        ? product.price
        : roundMoney(
            product.price *
              (GRADE_ADJUSTMENTS[gradeCandidate].multiplier /
                GRADE_ADJUSTMENTS[product.defaultGrade].multiplier)
          );

    const pickDefault = (opts?: { label: string; priceDelta: number }[]) =>
      opts?.find((opt) => opt.priceDelta === 0) ?? opts?.[0];

    const ramOpt =
      product.ramOptions?.find((opt) => opt.label === input.ram) ??
      pickDefault(product.ramOptions);
    const storageOpt =
      product.storageOptions?.find((opt) => opt.label === input.storage) ??
      pickDefault(product.storageOptions);
    const osOpt =
      product.osOptions?.find((opt) => opt.label === input.os) ??
      pickDefault(product.osOptions);

    const baseUnitPrice = Math.max(
      49,
      roundMoney(
        baseAtGrade +
          (ramOpt?.priceDelta ?? 0) +
          (storageOpt?.priceDelta ?? 0) +
          (osOpt?.priceDelta ?? 0)
      )
    );

    const warrantyId: WarrantyId =
      input.warrantyId === '2yr' || input.warrantyId === '5yr' ? input.warrantyId : '1yr';
    const warrantyOption = getWarrantyOption(warrantyId);
    const warrantyPrice = getWarrantyPrice(warrantyId, baseUnitPrice);
    const unitPrice = roundMoney(baseUnitPrice + warrantyPrice);

    const summaryParts = [
      gradeCandidate,
      ramOpt?.label,
      storageOpt?.label,
      osOpt?.label,
    ].filter(Boolean);

    verified.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      grade: gradeCandidate,
      configSummary: summaryParts.join(' · '),
      warrantyId,
      warrantyLabel: warrantyOption.label,
      baseUnitPrice,
      warrantyPrice,
      unitPrice,
      quantity,
      image: product.image,
    });
  }

  return { items: verified };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Basic security headers (never set X-Frame-Options so AI Studio iframe preview renders cleanly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Stripe Webhook MUST be mounted before express.json() to preserve raw request body for HMAC signature verification
  app.post(
    '/api/stripe/webhook',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      const stripe = getStripeClient();
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
      if (!stripe || !webhookSecret) {
        res.status(503).json({ error: 'Stripe webhook is not configured on this server.' });
        return;
      }

      const signature = req.headers['stripe-signature'];
      if (typeof signature !== 'string' || !signature) {
        res.status(400).json({ error: 'Missing Stripe signature header.' });
        return;
      }

      try {
        const event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
        if (event.type === 'checkout.session.completed') {
          const session = event.data.object as Stripe.Checkout.Session;
          console.info(
            `[Stripe] Verified checkout.session.completed: ${session.id} (${session.payment_status})`
          );
        }
        res.json({ received: true, type: event.type });
      } catch {
        res.status(400).json({ error: 'Invalid Stripe webhook signature.' });
      }
    }
  );

  app.use(express.json({ limit: '256kb' }));

  // Health & Stripe readiness status (never exposes keys or secrets)
  app.get('/api/stripe/status', (_req: Request, res: Response) => {
    const mode = getStripeMode();
    res.json({
      configured: mode !== 'unconfigured',
      mode,
      pciCompliance: 'PCI-DSS SAQ A (Stripe Hosted Checkout)',
      acceptedMethods: ['Visa', 'Mastercard', 'American Express', 'Discover', 'Apple Pay', 'Google Pay', 'Link'],
      statementDescriptor: 'SHOPLAPTOPSONLINE',
    });
  });

  // Server-authoritative Stripe Checkout Session creator
  app.post('/api/stripe/create-checkout-session', async (req: Request, res: Response) => {
    const body = req.body as {
      items?: unknown;
      promoCode?: unknown;
      customerEmail?: unknown;
      customerName?: unknown;
      poNumber?: unknown;
      consentAccepted?: unknown;
    };

    if (body.consentAccepted !== true) {
      res.status(400).json({
        error: 'You must accept the Terms of Service, Privacy Policy, and 30-Day Return Policy before payment.',
      });
      return;
    }

    const { items, error } = verifyAndPriceCartItems(body.items);
    if (error || items.length === 0) {
      res.status(400).json({ error: error ?? 'Invalid cart contents.' });
      return;
    }

    const emailStr =
      typeof body.customerEmail === 'string' ? body.customerEmail.trim().slice(0, 254) : '';
    if (emailStr && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const promoStr =
      typeof body.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';
    const promoApplied = promoStr === 'SHOP10' || promoStr === 'USA10';

    const poNumber =
      typeof body.poNumber === 'string'
        ? body.poNumber.trim().replace(/[^\w\-./ ]/g, '').slice(0, 64)
        : '';

    // Server-authoritative totals
    const subtotal = roundMoney(
      items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    );
    const discount = promoApplied ? roundMoney(subtotal * 0.1) : 0;
    const discountedSubtotal = roundMoney(Math.max(0, subtotal - discount));
    const shipping =
      discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : FLAT_SHIPPING_FEE;
    const tax = roundMoney(discountedSubtotal * ESTIMATED_TAX_RATE);
    const total = roundMoney(discountedSubtotal + shipping + tax);

    const stripe = getStripeClient();
    if (!stripe) {
      res.status(200).json({
        mode: 'unconfigured',
        verifiedSummary: {
          subtotal,
          discount,
          shipping,
          tax,
          total,
          promoApplied,
          itemCount: items.reduce((s, i) => s + i.quantity, 0),
        },
        message:
          'Stripe is ready to connect. Add STRIPE_SECRET_KEY in Secrets to enable live hosted payment capture.',
      });
      return;
    }

    try {
      const origin = resolveAppOrigin(req);
      const discountFactor = promoApplied ? 0.9 : 1;

      const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => {
        const effectiveUnitCents = Math.max(
          50,
          Math.round(item.unitPrice * discountFactor * 100)
        );
        const imageUrl = `${origin}${item.image.startsWith('/') ? item.image : `/${item.image}`}`;
        const isPublicHttps = imageUrl.startsWith('https://');
        return {
          quantity: item.quantity,
          price_data: {
            currency: 'usd',
            unit_amount: effectiveUnitCents,
            product_data: {
              name: item.name,
              description: `${item.configSummary} · ${item.warrantyLabel}${
                promoApplied ? ` (Includes 10% ${promoStr} Discount)` : ''
              }`.slice(0, 490),
              ...(isPublicHttps ? { images: [imageUrl] } : {}),
              metadata: {
                sku: item.sku,
                grade: item.grade,
                warrantyId: item.warrantyId,
              },
            },
          },
        };
      });

      if (tax > 0) {
        lineItems.push({
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: Math.round(tax * 100),
            product_data: {
              name: 'Estimated US Sales Tax (7%)',
              description: 'Calculated on merchandise and warranty subtotal',
            },
          },
        });
      }

      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: lineItems,
        ...(emailStr ? { customer_email: emailStr } : {}),
        billing_address_collection: 'required',
        shipping_address_collection: {
          allowed_countries: ['US'],
        },
        phone_number_collection: {
          enabled: true,
        },
        shipping_options: [
          {
            shipping_rate_data: {
              type: 'fixed_amount',
              fixed_amount: {
                amount: Math.round(shipping * 100),
                currency: 'usd',
              },
              display_name:
                shipping === 0
                  ? 'Free US Ground Shipping (Orders $199+)'
                  : 'US Ground Shipping (UPS / FedEx)',
              delivery_estimate: {
                minimum: { unit: 'business_day', value: 2 },
                maximum: { unit: 'business_day', value: 5 },
              },
            },
          },
        ],
        payment_intent_data: {
          statement_descriptor: 'SHOPLAPTOPSONLINE',
          metadata: {
            merchant: 'Shop Laptops Online (SHOPLAPTOPSONLINE.COM)',
            promoCode: promoApplied ? promoStr : '',
            poNumber,
          },
        },
        custom_text: {
          submit: {
            message:
              'Backed by a 1-Year Hardware Warranty & 30-Day Hassle-Free Returns from Shop Laptops Online (Jacksonville, FL).',
          },
        },
        metadata: {
          poNumber,
          promoCode: promoApplied ? promoStr : '',
          consentAcceptedAt: new Date().toISOString(),
        },
        success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/?checkout=cancelled`,
      });

      res.status(200).json({
        mode: getStripeMode(),
        sessionId: session.id,
        checkoutUrl: session.url,
        verifiedSummary: {
          subtotal,
          discount,
          shipping,
          tax,
          total,
          promoApplied,
        },
      });
    } catch {
      res.status(502).json({
        error: 'Unable to initialize Stripe Checkout right now. Please verify your Stripe configuration or try again.',
      });
    }
  });

  // Verify completed Stripe Checkout Session on redirect return
  app.get('/api/stripe/session-status', async (req: Request, res: Response) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
    if (!/^cs_(test|live)_[A-Za-z0-9_]{8,128}$/.test(sessionId)) {
      res.status(400).json({ error: 'Invalid Checkout Session ID format.' });
      return;
    }

    const stripe = getStripeClient();
    if (!stripe) {
      res.status(503).json({ error: 'Stripe is not configured on this server.' });
      return;
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      res.json({
        sessionId: session.id,
        status: session.status,
        paymentStatus: session.payment_status,
        amountTotal: typeof session.amount_total === 'number' ? roundMoney(session.amount_total / 100) : 0,
        currency: (session.currency ?? 'usd').toUpperCase(),
        customerEmail: session.customer_details?.email ?? session.customer_email ?? '',
        customerName: session.customer_details?.name ?? '',
      });
    } catch {
      res.status(404).json({ error: 'Checkout session not found.' });
    }
  });

  // Google Merchant Center / Google Shopping Ads RSS 2.0 XML Feed
  app.get('/api/feeds/google-shopping.xml', (req: Request, res: Response) => {
    const origin = resolveAppOrigin(req);
    const xml = buildGoogleShoppingXml(PRODUCTS, origin);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(xml);
  });

  // Google Merchant Center TSV Spreadsheet Feed
  app.get('/api/feeds/google-shopping.tsv', (req: Request, res: Response) => {
    const origin = resolveAppOrigin(req);
    const tsv = buildGoogleShoppingTsv(PRODUCTS, origin);
    res.setHeader('Content-Type', 'text/tab-separated-values; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="shoplaptopsonline-google-shopping-feed.tsv"'
    );
    res.send(tsv);
  });

  // Google Shopping Content API JSON Feed & Diagnostics
  app.get('/api/feeds/google-shopping.json', (req: Request, res: Response) => {
    const origin = resolveAppOrigin(req);
    const items = PRODUCTS.map((p) => toGoogleShoppingItem(p, origin));
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({
      merchant: 'Shop Laptops Online (SHOPLAPTOPSONLINE.COM)',
      generatedAt: new Date().toISOString(),
      feedUrls: {
        xml: `${origin}/api/feeds/google-shopping.xml`,
        tsv: `${origin}/api/feeds/google-shopping.tsv`,
        json: `${origin}/api/feeds/google-shopping.json`,
      },
      summary: {
        totalProducts: items.length,
        inStockCount: items.filter((i) => i.availability === 'in_stock').length,
        hotTop20Count: items.filter((i) => i.custom_label_0 === 'Hot Top 20').length,
        clearanceTop50Count: items.filter((i) => i.custom_label_0 === 'Top 50 Clearance').length,
        refurbishedCount: items.filter((i) => i.condition === 'refurbished').length,
        newCount: items.filter((i) => i.condition === 'new').length,
        withSalePriceCount: items.filter((i) => Boolean(i.sale_price)).length,
      },
      items,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shop Laptops Online server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
