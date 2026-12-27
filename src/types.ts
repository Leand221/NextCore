export interface ConfigStatus {
  mercadoPagoConfigured: boolean;
  hasBinaryInstaller: boolean;
  priceBrl: number;
  trialDays: number;
  supportEmail: string;
}

export type OrderStatus = 'pending' | 'paid' | 'rejected' | 'cancelled' | 'expired';
export type PaymentMethod = 'pix' | 'checkout_pro';

export interface OrderResponse {
  orderId: string;
  mode: 'mercadopago';
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  amount: number;
  currency: 'BRL';
  customerName: string;
  businessName: string;
  customerEmail: string;
  mpInitPoint?: string;
  pixQrCode?: string;
  pixQrCodeBase64?: string;
  pixExpiresAt?: string;
  licenseKey?: string;
  downloadUrl?: string;
  downloadCount: number;
  hasBinaryInstaller: boolean;
  createdAt: string;
  paidAt?: string;
}

export interface TrialResponse {
  alreadyRegistered?: boolean;
  trialId: string;
  customerName: string;
  businessName: string;
  customerEmail: string;
  licenseKey: string;
  downloadUrl: string;
  downloadCount: number;
  hasBinaryInstaller: boolean;
  createdAt: string;
  expiresAt: string;
  daysRemaining: number;
  isExpired: boolean;
}

export type LookupResponse =
  | { kind: 'order'; order: OrderResponse }
  | { kind: 'trial'; trial: TrialResponse };

export interface ProductScreen {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
  secondaryCaption?: string;
  highlights: string[];
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  businessName: string;
  segment: string;
  cityState: string;
  rating: number;
  quote: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface TestimonialsResponse {
  testimonials: TestimonialItem[];
  totalCount: number;
  verifiedCount: number;
  averageRating: number | null;
}

export type LeadIntent = 'trial' | 'buy';

export interface LeadItem {
  id: string;
  name: string;
  phone: string;
  email?: string;
  orderId?: string;
  licenseKey?: string;
  orderStatus?: OrderStatus;
  intent: LeadIntent;
  createdAt: string;
}

export interface AdminStatusResponse {
  needsSetup: boolean;
}

export interface AdminLeadsResponse {
  leads: LeadItem[];
  totalLeads: number;
  trialLeads: number;
  buyLeads: number;
  paidOrdersCount: number;
}
