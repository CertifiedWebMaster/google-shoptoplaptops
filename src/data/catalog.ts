import { CosmeticGrade, Product, WarrantyId, WarrantyOption } from '../types/store';
import { CLEARANCE_LAPTOP_PRODUCTS } from './clearanceLaptops';
import { LAPTOP_PRODUCTS } from './laptops';
import { RETAIL_LAPTOP_PRODUCTS } from './retailLaptops';

export const HERO_IMAGE =
  '/src/assets/images/hero_neon_emerald_laptop.jpg';

const IMG_DESKTOP =
  '/src/assets/images/product_desktop_micro_1798000237263.jpg';
const IMG_MONITOR =
  '/src/assets/images/product_monitor_ultrawide_1798000237753.jpg';
const IMG_SERVER =
  '/src/assets/images/product_server_rack_1798000240058.jpg';

export const CATEGORIES = [
  'Hot Top 20',
  'Top 50 Clearance',
  'All',
  'Laptops',
  'Desktops',
  'Monitors',
  'Servers',
  'Workstations',
  'Phones',
] as const;

export const GRADE_ADJUSTMENTS: Record<
  CosmeticGrade,
  { multiplier: number; note: string }
> = {
  'Factory New': {
    multiplier: 1.28,
    note: 'Brand new sealed factory unit with full manufacturer packaging.',
  },
  'Grade A': {
    multiplier: 1.0,
    note: 'Clean chassis, bright flawless screen, minimal prior handling.',
  },
  'Grade B': {
    multiplier: 0.88,
    note: 'Light scuffs or minor wear on lid/palmrest; 100% tested hardware.',
  },
  'Grade C': {
    multiplier: 0.78,
    note: 'Noticeable cosmetic wear for maximum value; fully functional.',
  },
};

export const WARRANTY_OPTIONS: WarrantyOption[] = [
  {
    id: '1yr',
    label: '1-Year Hardware Warranty',
    shortLabel: '1 Year',
    basePrice: 0,
    summary: 'Included free standard parts & labor coverage.',
  },
  {
    id: '2yr',
    label: '2-Year Extended Warranty',
    shortLabel: '2 Years',
    basePrice: 29.99,
    summary: 'Extended parts & labor with priority turnaround.',
  },
  {
    id: '5yr',
    label: '5-Year Protection Plan',
    shortLabel: '5 Years',
    basePrice: 49.99,
    summary: 'Long-term hardware coverage with advance replacement.',
  },
];

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatMoney(amount: number): string {
  return roundMoney(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getWarrantyOption(id: WarrantyId | string): WarrantyOption {
  return WARRANTY_OPTIONS.find((opt) => opt.id === id) ?? WARRANTY_OPTIONS[0];
}

export function getWarrantyPrice(
  warrantyId: WarrantyId | string,
  itemPrice: number
): number {
  const option = getWarrantyOption(warrantyId);
  if (option.basePrice === 0) return 0;
  const multiplier = itemPrice > 500 ? 2 : 1;
  return roundMoney(option.basePrice * multiplier);
}

export const PRODUCTS: Product[] = [
  ...RETAIL_LAPTOP_PRODUCTS,
  ...CLEARANCE_LAPTOP_PRODUCTS,
  ...LAPTOP_PRODUCTS.map((p) => ({
    ...p,
    retailSource: 'Enterprise Refurb' as const,
  })),
  {
    id: 'dell-optiplex-7090-micro',
    sku: 'ULS-DL7090M-I5',
    name: 'Dell OptiPlex 7090 Micro Form Factor PC',
    brand: 'Dell',
    category: 'Desktops',
    image: IMG_DESKTOP,
    imageAlt: 'Dell OptiPlex 7090 compact matte black micro desktop computer',
    price: 299,
    msrp: 879,
    defaultGrade: 'Grade A',
    stockCount: 82,
    featured: true,
    summary: 'Intel Core i5-10500T · 16GB RAM · 256GB NVMe · Dual DP',
    description:
      'Ultra-compact 1-liter business desktop designed to mount behind a monitor or fit cleanly inside reception desks and classrooms. Ships with genuine Dell power adapter.',
    specs: [
      { label: 'Processor', value: 'Intel Core i5-10500T (6C / 12T, 35W)' },
      { label: 'Memory', value: '16GB DDR4-2666MHz SO-DIMM' },
      { label: 'Storage', value: '256GB M.2 PCIe NVMe SSD' },
      { label: 'Video Outputs', value: '2x DisplayPort 1.4 (4K @ 60Hz)' },
      { label: 'Networking', value: 'Gigabit Ethernet RJ-45 + Wi-Fi 6' },
      { label: 'Form Factor', value: 'Micro Chassis (7.2" × 7.0" × 1.4")' },
    ],
    configurable: true,
    ramOptions: [
      { label: '8GB RAM', priceDelta: -25 },
      { label: '16GB RAM', priceDelta: 0 },
      { label: '32GB RAM', priceDelta: 65 },
    ],
    storageOptions: [
      { label: '256GB NVMe SSD', priceDelta: 0 },
      { label: '512GB NVMe SSD', priceDelta: 35 },
      { label: '1TB NVMe SSD', priceDelta: 75 },
    ],
    osOptions: [
      { label: 'Windows 11 Pro', priceDelta: 0 },
      { label: 'Windows 10 Pro', priceDelta: 0 },
      { label: 'No OS (Wiped)', priceDelta: -20 },
    ],
    ports: 'USB-C 3.2 Gen 2, 5x USB-A, 2x DisplayPort, RJ-45, Audio',
    weight: '2.56 lbs (1.16 kg)',
  },
  {
    id: 'hp-elitedesk-800-g6-sff',
    sku: 'ULS-HP800G6-I7',
    name: 'HP EliteDesk 800 G6 Small Form Factor PC',
    brand: 'HP',
    category: 'Desktops',
    image: IMG_DESKTOP,
    imageAlt: 'HP EliteDesk 800 G6 small form factor business desktop PC',
    price: 369,
    msrp: 1099,
    defaultGrade: 'Grade A',
    stockCount: 47,
    featured: false,
    summary: 'Intel Core i7-10700 · 16GB RAM · 512GB SSD · Win 11 Pro',
    description:
      'Tool-less serviceable SFF office PC with 8-core desktop performance, four DIMM expansion slots, and dual M.2 bays. Built for accounting suites, ERP terminals, and multi-monitor workstations.',
    specs: [
      { label: 'Processor', value: 'Intel Core i7-10700 (8C / 16T, up to 4.8GHz)' },
      { label: 'Memory', value: '16GB DDR4-2933MHz (4 Slots)' },
      { label: 'Storage', value: '512GB PCIe NVMe SSD' },
      { label: 'Expansion', value: '2x PCIe Slots, 2x M.2, 2x 3.5" Bays' },
      { label: 'Power Supply', value: '260W 92% High-Efficiency PSU' },
      { label: 'Security', value: 'TPM 2.0 + HP Sure Start BIOS' },
    ],
    configurable: true,
    ramOptions: [
      { label: '16GB RAM', priceDelta: 0 },
      { label: '32GB RAM', priceDelta: 60 },
      { label: '64GB RAM', priceDelta: 150 },
    ],
    storageOptions: [
      { label: '256GB NVMe SSD', priceDelta: -25 },
      { label: '512GB NVMe SSD', priceDelta: 0 },
      { label: '1TB NVMe SSD', priceDelta: 55 },
    ],
    osOptions: [
      { label: 'Windows 11 Pro', priceDelta: 0 },
      { label: 'Windows 10 Pro', priceDelta: 0 },
    ],
    ports: 'USB-C 3.2, 8x USB-A, 2x DisplayPort 1.4, Gigabit RJ-45',
    weight: '13.5 lbs (6.13 kg)',
  },
  {
    id: 'dell-ultrasharp-u2722d',
    sku: 'ULS-DLU2722D',
    name: 'Dell UltraSharp U2722D 27" QHD IPS Monitor',
    brand: 'Dell',
    category: 'Monitors',
    image: IMG_MONITOR,
    imageAlt: 'Dell UltraSharp 27-inch thin bezel IPS office monitor',
    price: 229,
    msrp: 569,
    defaultGrade: 'Grade A',
    stockCount: 64,
    featured: true,
    summary: '2560x1440 QHD · 100% sRGB · USB-C Hub · Height/Pivot Stand',
    description:
      'Color-calibrated 27-inch QHD panel inspected with zero dead pixels and zero panel bruising. Includes original Dell ergonomic height/swivel/pivot stand plus power and DisplayPort cables.',
    specs: [
      { label: 'Screen Size', value: '27.0" Diagonal Anti-Glare IPS' },
      { label: 'Resolution', value: '2560 x 1440 (QHD) @ 60Hz' },
      { label: 'Color Accuracy', value: '100% sRGB, 95% DCI-P3, Delta E < 2' },
      { label: 'Inputs', value: 'DisplayPort 1.4, HDMI, USB-C Upstream' },
      { label: 'Ergonomics', value: 'Height, Tilt, Swivel, 90° Pivot, VESA 100x100' },
      { label: 'Included', value: 'Power Cable + DisplayPort Cable' },
    ],
    configurable: false,
    ports: 'DP 1.4, DP Out (Daisy Chain), HDMI, USB-C, 3x USB-A Hub',
    weight: '14.6 lbs with stand',
  },
  {
    id: 'samsung-s27r650-fhd',
    sku: 'ULS-SMS27R650',
    name: 'Samsung Business S27R650 27" Frameless LED',
    brand: 'Samsung',
    category: 'Monitors',
    image: IMG_MONITOR,
    imageAlt: 'Samsung 27-inch frameless LED business display monitor',
    price: 139,
    msrp: 329,
    defaultGrade: 'Grade A',
    stockCount: 95,
    featured: false,
    summary: '1920x1080 FHD · 75Hz IPS · 3-Sided Borderless · VESA',
    description:
      'High-value dual-monitor deployment display with ultra-slim bezels, flicker-free eye saver mode, and full multi-axis adjustable base. Available in matched pallet quantities.',
    specs: [
      { label: 'Screen Size', value: '27.0" IPS Wide Viewing Angle (178°/178°)' },
      { label: 'Resolution', value: '1920 x 1080 Full HD @ 75Hz' },
      { label: 'Response Time', value: '5ms Gray-to-Gray' },
      { label: 'Inputs', value: 'DisplayPort, HDMI, VGA' },
      { label: 'USB Hub', value: '2x USB 3.0 + 2x USB 2.0' },
      { label: 'Included', value: 'Power Cable + HDMI Cable' },
    ],
    configurable: false,
    ports: 'HDMI 1.4, DisplayPort 1.2, VGA, 4x USB Hub, Audio Out',
    weight: '14.1 lbs with stand',
  },
  {
    id: 'dell-poweredge-r640',
    sku: 'ULS-DLR640-2X',
    name: 'Dell PowerEdge R640 1U Rack Server (8-Bay)',
    brand: 'Dell',
    category: 'Servers',
    image: IMG_SERVER,
    imageAlt: 'Dell PowerEdge R640 enterprise 1U rackmount server chassis',
    price: 1189,
    msrp: 4850,
    defaultGrade: 'Grade A',
    stockCount: 11,
    featured: true,
    summary: '2x Xeon Silver 4214 · 64GB ECC · 2x 960GB SSD · iDRAC9',
    description:
      'Dense 1U dual-socket enterprise rack server thoroughly burn-in tested over 24 hours. Configured with redundant platinum power supplies, PERC H730P RAID controller, and iDRAC9 Enterprise.',
    specs: [
      { label: 'Processors', value: 'Dual Intel Xeon Silver 4214 (24C / 48T Total)' },
      { label: 'Memory', value: '64GB DDR4 ECC Registered (24 DIMM Slots)' },
      { label: 'Storage', value: '2x 960GB Enterprise SATA SSD + 6 Empty Bays' },
      { label: 'RAID Controller', value: 'PERC H730P 2GB NV Cache' },
      { label: 'Management', value: 'iDRAC9 Enterprise Dedicated Port' },
      { label: 'Power', value: 'Dual 750W Hot-Plug Platinum PSUs' },
    ],
    configurable: true,
    ramOptions: [
      { label: '64GB ECC RAM', priceDelta: 0 },
      { label: '128GB ECC RAM', priceDelta: 160 },
      { label: '256GB ECC RAM', priceDelta: 380 },
    ],
    storageOptions: [
      { label: '2x 960GB SSD', priceDelta: 0 },
      { label: '4x 960GB SSD', priceDelta: 180 },
      { label: 'No Drives (8 Trays Incl.)', priceDelta: -140 },
    ],
    osOptions: [
      { label: 'No OS (BIOS Reset)', priceDelta: 0 },
      { label: 'Windows Server 2022 Eval', priceDelta: 0 },
    ],
    ports: '4x 1GbE RJ-45, iDRAC9, 3x USB 3.0, VGA Front/Rear',
    weight: '42.0 lbs (19.1 kg)',
  },
  {
    id: 'hp-proliant-dl360-g10',
    sku: 'ULS-HPDL360G10',
    name: 'HPE ProLiant DL360 Gen10 1U Rack Server',
    brand: 'HP',
    category: 'Servers',
    image: IMG_SERVER,
    imageAlt: 'HPE ProLiant DL360 Gen10 1U rack server with hot-swap drive bays',
    price: 1099,
    msrp: 4400,
    defaultGrade: 'Grade A',
    stockCount: 9,
    featured: false,
    summary: '2x Xeon Silver 4114 · 64GB ECC · P408i-a · iLO 5',
    description:
      'Data center workhorse engineered for virtualization clusters, SQL databases, and private cloud labs. Firmware updated, Smart Array P408i-a verified, and rack rails optional.',
    specs: [
      { label: 'Processors', value: 'Dual Intel Xeon Silver 4114 (20C / 40T Total)' },
      { label: 'Memory', value: '64GB DDR4 ECC Registered' },
      { label: 'Storage', value: '8-Bay 2.5" SFF Chassis (2x 900GB SAS Incl.)' },
      { label: 'Controller', value: 'HPE Smart Array P408i-a SR Gen10' },
      { label: 'Management', value: 'HPE iLO 5 Standard' },
      { label: 'Power', value: 'Dual 500W Flex Slot Titanium PSUs' },
    ],
    configurable: true,
    ramOptions: [
      { label: '64GB ECC RAM', priceDelta: 0 },
      { label: '128GB ECC RAM', priceDelta: 170 },
    ],
    storageOptions: [
      { label: '2x 900GB SAS HDD', priceDelta: 0 },
      { label: '2x 960GB Enterprise SSD', priceDelta: 190 },
    ],
    osOptions: [{ label: 'No OS (Clean Firmware)', priceDelta: 0 }],
    ports: '4x 1GbE LOM, Dedicated iLO, 4x USB 3.0, VGA',
    weight: '36.5 lbs (16.5 kg)',
  },
  {
    id: 'dell-precision-3650-ws',
    sku: 'ULS-DL3650-RTX',
    name: 'Dell Precision 3650 CAD Tower Workstation',
    brand: 'Dell',
    category: 'Workstations',
    image: IMG_DESKTOP,
    imageAlt: 'Dell Precision 3650 workstation tower chassis',
    price: 749,
    msrp: 2150,
    defaultGrade: 'Grade A',
    stockCount: 16,
    featured: false,
    summary: 'Xeon W-1350P · 32GB ECC · 1TB NVMe · Quadro RTX A2000',
    description:
      'ISV-certified engineering workstation tailored for AutoCAD, Revit, SolidWorks, and video timelines. Stress-tested under GPU and CPU load with clean BIOS and Windows 11 Pro.',
    specs: [
      { label: 'Processor', value: 'Intel Xeon W-1350P (6C / 12T, up to 5.1GHz)' },
      { label: 'Memory', value: '32GB DDR4 ECC Memory' },
      { label: 'Graphics', value: 'NVIDIA RTX A2000 6GB Workstation GPU' },
      { label: 'Storage', value: '1TB PCIe Gen4 NVMe SSD' },
      { label: 'Power Supply', value: '550W 90% Gold Certified PSU' },
      { label: 'OS', value: 'Windows 11 Pro for Workstations' },
    ],
    configurable: true,
    ramOptions: [
      { label: '32GB ECC RAM', priceDelta: 0 },
      { label: '64GB ECC RAM', priceDelta: 120 },
    ],
    storageOptions: [
      { label: '512GB NVMe SSD', priceDelta: -45 },
      { label: '1TB NVMe SSD', priceDelta: 0 },
      { label: '2TB NVMe SSD', priceDelta: 95 },
    ],
    osOptions: [
      { label: 'Windows 11 Pro WS', priceDelta: 0 },
      { label: 'Windows 10 Pro WS', priceDelta: 0 },
    ],
    ports: '4x MiniDP (RTX A2000), 2x DP, USB-C, 8x USB-A, 2.5GbE',
    weight: '22.4 lbs (10.1 kg)',
  },
  {
    id: 'cisco-8841-voip',
    sku: 'ULS-CS8841-5PK',
    name: 'Cisco IP Phone 8841 VoIP Desk Bundle (5-Pack)',
    brand: 'Cisco',
    category: 'Phones',
    image: IMG_DESKTOP,
    imageAlt: 'Cisco enterprise office hardware bundle',
    price: 185,
    msrp: 695,
    defaultGrade: 'Grade A',
    stockCount: 34,
    featured: false,
    summary: '5x PoE Color Screen Handsets · HD Voice · Dual GbE',
    description:
      'Complete 5-desk business VoIP phone refresh bundle sourced from enterprise office closures. Every handset is factory reset, sanitized, tested for speaker/mic clarity, and packed with coiled cords.',
    specs: [
      { label: 'Quantity', value: '5x Matched Cisco 8841 Desk Phones' },
      { label: 'Display', value: '5" High-Resolution Widescreen Color LCD' },
      { label: 'Lines', value: '5 Programmable Line Keys' },
      { label: 'Power', value: 'Power over Ethernet (PoE 802.3af Class 2)' },
      { label: 'Audio', value: 'Full-Duplex HD Wideband Speakerphone' },
      { label: 'Network', value: 'Integrated Dual-Port Gigabit Switch' },
    ],
    configurable: false,
    ports: '2x Gigabit Ethernet (PC Passthrough), Headset RJ-9',
    weight: '11.5 lbs (5-pack box)',
  },
];

export const GRADING_GUIDE = [
  {
    grade: 'Factory New' as CosmeticGrade,
    tagline: 'Unopened retail or enterprise bulk box',
    warranty: 'Full Manufacturer + 1-Year Support',
    screen: 'Brand new, sealed factory panel with protective film.',
    chassis: 'Zero handling marks; original accessories and documentation sealed inside.',
    bestFor: 'Executive gifting, client-facing desks, or strict procurement mandates.',
  },
  {
    grade: 'Grade A' as CosmeticGrade,
    tagline: 'Cleanest refurbished condition available',
    warranty: '1-Year Hardware Warranty Included',
    screen: 'Bright, uniform display free of dead pixels, scratches, or pressure marks.',
    chassis: 'Minimal signs of previous enterprise use; keyboards and hinges feel crisp.',
    bestFor: 'Everyday business deployments, remote employees, and retail buyers.',
  },
  {
    grade: 'Grade B' as CosmeticGrade,
    tagline: 'Best dollar-for-performance balance',
    warranty: '1-Year Hardware Warranty Included',
    screen: '100% functional panel; may show faint keyboard marks invisible when powered on.',
    chassis: 'Light scuffs or minor gloss on trackpad/lid from normal office transport.',
    bestFor: 'Engineering labs, warehouses, classrooms, and budget-conscious teams.',
  },
  {
    grade: 'Grade C' as CosmeticGrade,
    tagline: 'Maximum liquidation savings',
    warranty: '1-Year Hardware Warranty Included',
    screen: 'Fully legible working screen; may have light cosmetic blemishes or small bright spot.',
    chassis: 'Noticeable scratches, small dings, or sticker shadowing on outer casing.',
    bestFor: 'Call centers, kiosks, POS terminals, and secondary test machines.',
  },
];

export const WHOLESALE_TIERS = [
  {
    volume: '5 – 24 Units',
    discount: '6% Off Unit Price',
    shipping: 'Free Ground Shipping',
    support: 'Dedicated Quote Rep',
  },
  {
    volume: '25 – 99 Units',
    discount: '12% Off Unit Price',
    shipping: 'Palletized Freight Included',
    support: 'Custom OS Imaging & BIOS Asset Tag',
  },
  {
    volume: '100+ Units',
    discount: 'Custom Contract Pricing',
    shipping: 'Scheduled Dock Delivery',
    support: 'Net 30 Terms & ITAD Trade-In Credit',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'We replaced 42 aging laptops across two regional clinics using Grade A Latitude 7420 units. Every battery passed above 85% and our hardware budget came in 54% under Dell direct quotes.',
    name: 'David Halvorsen',
    role: 'IT Infrastructure Director',
    org: 'Suncoast Medical Group',
  },
  {
    quote:
      'Ordering matched OptiPlex 7090 Micro PCs with custom 32GB upgrades saved our district two weeks of bench time. They arrived pre-imaged with Windows 11 Pro and ready to deploy.',
    name: 'Rachel Morales',
    role: 'Director of Technology',
    org: 'Brevard Charter Academies',
  },
  {
    quote:
      'Fast RMA turnaround matters more than rock-bottom price. In 18 months of buying monitors and PowerEdge nodes from Shop Laptops Online, one unit arrived damaged in transit and a replacement shipped the same afternoon.',
    name: 'Kenneth Park',
    role: 'Operations Lead',
    org: 'Redwood Logistics Corp',
  },
];

export const INFO_MODAL_CONTENT = {
  warranty: {
    title: '1-Year Hardware Warranty',
    subtitle: 'Included on every certified refurbished laptop, desktop, monitor, and server.',
    sections: [
      {
        heading: 'What Is Covered',
        body: 'All internal hardware components including motherboard, processor, memory, solid-state storage, LCD panel, power supply, and AC adapter are covered against defects in material or workmanship for 12 full months from delivery.',
      },
      {
        heading: 'Optional 2-Year & 5-Year Plans',
        body: 'Upgrade coverage in the product configurator or directly during checkout. Items $500 or under: 1 Year is free, 2 Years is $29.99, and 5 Years is $49.99. Items priced over $500 double the extended rate (2 Years is $59.98, 5 Years is $99.98).',
      },
      {
        heading: 'Simple Claim Process',
        body: 'Call 1-800-555-0194 or email support@shoplaptopsonline.com with your order number. Most warranty replacements ship within 1 business day of approval.',
      },
    ],
  },
  returns: {
    title: '30-Day Hassle-Free Returns & Refund Policy',
    subtitle: 'Zero hidden restocking fees on standard retail orders · Full refund to original payment method.',
    sections: [
      {
        heading: '30-Day Return & Cancellation Window',
        body: 'Orders may be cancelled prior to carrier pickup for an immediate 100% refund. After delivery, initiate a return within 30 calendar days for a full refund or SKU exchange with zero restocking fees on standard retail orders.',
      },
      {
        heading: 'Refund Processing Timeline',
        body: 'Approved refunds are issued back to your original Stripe payment method (card, Apple Pay, Google Pay, or Link) within 2 business days of warehouse inspection, and typically post to your statement within 5–7 business days depending on your issuing bank.',
      },
      {
        heading: 'Condition Requirements & RMA Support',
        body: 'Return the unit with its original power adapter, cables, and protective packaging. Email support@shoplaptopsonline.com or call 1-800-555-0194 for a prepaid return authorization label. Data sanitization is performed upon receipt.',
      },
      {
        heading: 'Freight & Bulk Returns',
        body: 'Palletized B2B orders of 10 or more units are eligible for exchange or store credit under your master wholesale purchase agreement.',
      },
    ],
  },
  certification: {
    title: 'Microsoft Authorized Refurbisher',
    subtitle: 'Genuine Windows digital licenses, verified hardware diagnostics, NIST 800-88 wiping.',
    sections: [
      {
        heading: 'Authentic Software Licensing',
        body: 'Every Windows desktop and laptop ships with a genuine digital Certificate of Authenticity (COA) registered directly to the motherboard firmware — zero cracked keys or activation surprises.',
      },
      {
        heading: '27-Point Functional Inspection',
        body: 'Technicians stress-test CPU thermals, RAM channels, NVMe health, wireless cards, ports, cameras, microphones, speakers, hinges, and battery cycle counts before assigning a final cosmetic grade.',
      },
      {
        heading: 'Certified Data Sanitization',
        body: 'Prior enterprise data is permanently erased following NIST 800-88 purge standards prior to re-imaging.',
      },
    ],
  },
  about: {
    title: 'About Shop Laptops Online (SHOPLAPTOPSONLINE.COM)',
    subtitle: 'Direct enterprise liquidation heritage, reimagined for transparent online buying.',
    sections: [
      {
        heading: 'Who We Serve',
        body: 'Shop Laptops Online LLC (SHOPLAPTOPSONLINE.COM) supplies individuals, small businesses, school districts, call centers, and government agencies nationwide with certified refurbished and retail-matched hardware at 25%–70% below MSRP.',
      },
      {
        heading: 'US Fulfillment & Direct Support',
        body: 'Every unit is inspected, cleaned, packed in custom foam, and shipped from our Jacksonville, Florida distribution center (4800 Baymeadows Rd, Suite 210, Jacksonville, FL 32217). Hardware technicians answer our phones Monday through Friday, 8:30 AM – 6:00 PM EST at 1-800-555-0194.',
      },
    ],
  },
  grading: {
    title: 'Cosmetic Grading Standards',
    subtitle: 'Every unit is 100% tested functional — grades describe exterior appearance only.',
    sections: GRADING_GUIDE.map((g) => ({
      heading: `${g.grade} — ${g.tagline}`,
      body: `Screen: ${g.screen} Chassis: ${g.chassis} Recommended for: ${g.bestFor}`,
    })),
  },
  privacy: {
    title: 'Privacy Policy & Payment Security',
    subtitle: 'PCI-DSS SAQ A compliant payment processing via Stripe — we never store raw card details.',
    sections: [
      {
        heading: 'PCI-DSS Compliant Payment Processing',
        body: 'All credit/debit card, Apple Pay, Google Pay, and Link payments are tokenized and processed directly by Stripe, a PCI Service Provider Level 1 processor. Shop Laptops Online (SHOPLAPTOPSONLINE.COM) never sees, transmits, or stores raw card numbers or CVV codes on our servers.',
      },
      {
        heading: 'Information We Collect',
        body: 'We collect only the contact, shipping address, and order configuration details required to fulfill your shipment, register your hardware warranty, and deliver order receipts. Non-sensitive cart items and shipping preferences may be saved locally in your browser for convenience.',
      },
      {
        heading: 'Google Shopping & Ad Measurement',
        body: 'Standard e-commerce events (product views, cart additions, and purchases) may be shared with Google Ads / Merchant Center to keep catalog pricing and inventory accurate. We never sell personal customer contact lists to third-party data brokers.',
      },
      {
        heading: 'Data Access & Deletion Requests',
        body: 'To request a copy or permanent deletion of your order contact records, email privacy@shoplaptopsonline.com or write to Shop Laptops Online LLC, 4800 Baymeadows Rd, Suite 210, Jacksonville, FL 32217.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service & Billing Disclosures',
    subtitle: 'Shop Laptops Online LLC · SHOPLAPTOPSONLINE.COM · Clear pricing, shipping timelines, and billing descriptors.',
    sections: [
      {
        heading: 'Merchant Identity & Billing Statement Descriptor',
        body: 'Orders placed on this storefront are fulfilled by Shop Laptops Online LLC (SHOPLAPTOPSONLINE.COM), Jacksonville, FL. Approved charges appear on your card or bank statement as "SHOPLAPTOPSONLINE". All prices are listed and charged in US Dollars (USD).',
      },
      {
        heading: 'Shipping & Delivery Timelines',
        body: 'In-stock orders placed before 2:00 PM EST ship same business day via UPS or FedEx Ground. Orders $199 and above ship free within the contiguous United States; orders under $199 incur a flat $19.00 ground shipping fee. Standard delivery takes 2–5 business days.',
      },
      {
        heading: 'Hardware Condition & Warranty Terms',
        body: 'Each product listing clearly discloses its cosmetic condition (Factory New, Grade A, Grade B, or Grade C). Every unit includes a free 1-Year Hardware Warranty, with optional 2-Year ($29.99; $59.98 over $500) and 5-Year ($49.99; $99.98 over $500) coverage plans.',
      },
      {
        heading: 'Dispute Resolution & Customer Support',
        body: 'Before initiating a bank dispute or chargeback, please contact our Jacksonville support team at support@shoplaptopsonline.com or 1-800-555-0194 so we can resolve shipping, warranty, or refund requests within 1 business day.',
      },
    ],
  },
};
