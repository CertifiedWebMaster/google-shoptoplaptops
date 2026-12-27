export type ProductCategory =
  | 'Laptops'
  | 'Desktops'
  | 'Monitors'
  | 'Servers'
  | 'Workstations'
  | 'Phones';

export type CatalogFilter =
  | 'All'
  | 'Hot Top 20'
  | 'Top 50 Clearance'
  | ProductCategory;

export type RetailSource =
  | 'Walmart.com'
  | 'Staples.com'
  | 'ShopGoodwill.com'
  | 'Enterprise Refurb';

export type Brand =
  | 'Dell'
  | 'Lenovo'
  | 'HP'
  | 'Apple'
  | 'Microsoft'
  | 'Panasonic'
  | 'Acer'
  | 'ASUS'
  | 'Samsung'
  | 'MSI'
  | 'LG'
  | 'Toshiba'
  | 'Gateway'
  | 'Cisco';

export type CosmeticGrade =
  | 'Factory New'
  | 'Grade A'
  | 'Grade B'
  | 'Grade C';

export type WarrantyId = '1yr' | '2yr' | '5yr';

export interface ConfigOption {
  label: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: Brand;
  category: ProductCategory;
  image: string;
  imageAlt: string;
  price: number;
  msrp: number;
  matchedRetailPrice?: number;
  retailSource?: RetailSource;
  hotTop20?: boolean;
  hotTop20Rank?: number;
  clearanceTop50?: boolean;
  clearanceRank?: number;
  goodwillBasePrice?: number;
  markupPercent?: number;
  defaultGrade: CosmeticGrade;
  stockCount: number;
  featured: boolean;
  summary: string;
  description: string;
  specs: {
    label: string;
    value: string;
  }[];
  configurable: boolean;
  ramOptions?: ConfigOption[];
  storageOptions?: ConfigOption[];
  osOptions?: ConfigOption[];
  ports?: string;
  weight?: string;
}

export interface WarrantyOption {
  id: WarrantyId;
  label: string;
  shortLabel: string;
  basePrice: number;
  summary: string;
}

export interface SelectedConfig {
  grade: CosmeticGrade;
  ram: string;
  storage: string;
  os: string;
  warrantyId: WarrantyId;
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  brand: Brand;
  image: string;
  baseUnitPrice: number;
  unitPrice: number;
  quantity: number;
  configSummary: string;
  grade: CosmeticGrade;
  ram?: string;
  storage?: string;
  os?: string;
  warrantyId: WarrantyId;
  warrantyPrice: number;
  warrantyLabel: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  cityStateZip: string;
  poNumber?: string;
  paymentMethod?: 'stripe_checkout' | 'order_reservation';
  paymentStatus?: 'paid' | 'pending_stripe_activation';
  stripeSessionId?: string;
  consentAcceptedAt?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface QuoteRequest {
  id: string;
  createdAt: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  quantity: string;
  budget: string;
  notes: string;
}

export type InfoModalType =
  | 'warranty'
  | 'returns'
  | 'certification'
  | 'about'
  | 'grading'
  | 'privacy'
  | 'terms'
  | null;
