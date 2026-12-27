import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const LIFETIME_PRICE_BRL = 49.99;
const TRIAL_DAYS = 15;
const PRODUCT_NAME = 'NextCore PDV — Licença Vitalícia';
const INSTALLER_FILENAME = 'NextCore-PDV-Setup.exe';

const DATA_DIR = (process.env.DATA_DIR || '').trim()
  ? path.resolve((process.env.DATA_DIR || '').trim())
  : path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const INSTALLERS_DIR = path.resolve(__dirname, 'installers');

type OrderStatus = 'pending' | 'paid' | 'rejected' | 'cancelled' | 'expired';
type PaymentMethod = 'pix' | 'checkout_pro';

interface CustomerInfo {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  document?: string;
}

interface OrderRecord {
  orderId: string;
  mode: 'mercadopago';
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  amount: number;
  currency: 'BRL';
  customer: CustomerInfo;
  mpPaymentId?: string;
  mpPreferenceId?: string;
  mpInitPoint?: string;
  pixQrCode?: string;
  pixQrCodeBase64?: string;
  pixExpiresAt?: string;
  licenseKey?: string;
  downloadToken?: string;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
}

interface TrialRecord {
  trialId: string;
  customer: CustomerInfo;
  licenseKey: string;
  downloadToken: string;
  downloadCount: number;
  createdAt: string;
  expiresAt: string;
}

interface TestimonialRecord {
  id: string;
  authorName: string;
  businessName: string;
  segment: string;
  cityState: string;
  rating: number;
  quote: string;
  verifiedPurchase: boolean;
  verifiedOrderHash?: string;
  createdAt: string;
}

interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  orderId?: string;
  licenseKey?: string;
  orderStatus?: OrderStatus;
  intent: 'trial' | 'buy';
  createdAt: string;
}

interface StoreData {
  orders: OrderRecord[];
  trials: TrialRecord[];
  testimonials: TestimonialRecord[];
  leads: LeadRecord[];
  adminPasscodeHash?: string;
}

function ensureStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: StoreData = { orders: [], trials: [], testimonials: [], leads: [] };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      trials: Array.isArray(parsed.trials) ? parsed.trials : [],
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      adminPasscodeHash:
        typeof parsed.adminPasscodeHash === 'string' && parsed.adminPasscodeHash.includes(':')
          ? parsed.adminPasscodeHash
          : undefined,
    };
  } catch {
    return { orders: [], trials: [], testimonials: [], leads: [] };
  }
}

function saveStore(target: StoreData): boolean {
  const serialized = JSON.stringify(target, null, 2);
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
    return true;
  } catch (err) {
    console.warn('Aviso: renameSync falhou ao gravar store.json, tentando gravação direta:', err);
    try {
      fs.writeFileSync(STORE_PATH, serialized, 'utf8');
      return true;
    } catch (directErr) {
      console.error('Erro crítico: não foi possível gravar data/store.json:', directErr);
      return false;
    }
  }
}

const store = ensureStore();

function syncStoreFromDisk(): void {
  try {
    if (!fs.existsSync(STORE_PATH)) return;
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    if (Array.isArray(parsed.leads)) store.leads = parsed.leads;
    if (Array.isArray(parsed.orders)) store.orders = parsed.orders;
    if (Array.isArray(parsed.trials)) store.trials = parsed.trials;
    if (Array.isArray(parsed.testimonials)) store.testimonials = parsed.testimonials;
    if (typeof parsed.adminPasscodeHash === 'string' && parsed.adminPasscodeHash.includes(':')) {
      store.adminPasscodeHash = parsed.adminPasscodeHash;
    }
  } catch (err) {
    console.error('Aviso: erro ao sincronizar store.json do disco:', err);
  }
}

function recordLead(
  name: string,
  phone: string,
  intent: 'trial' | 'buy',
  extra?: {
    email?: string;
    orderId?: string;
    licenseKey?: string;
    orderStatus?: OrderStatus;
  }
): { record: LeadRecord; saved: boolean } {
  syncStoreFromDisk();
  const cleanName = sanitizeText(name, 80);
  const cleanPhone = sanitizeText(phone, 25);
  const phoneDigits = cleanPhone.replace(/\D/g, '');
  const cleanEmail = extra?.email ? normalizeEmail(extra.email) : undefined;
  const cleanOrderId = extra?.orderId ? sanitizeText(extra.orderId, 40).toUpperCase() : undefined;
  const cleanLicenseKey = extra?.licenseKey ? sanitizeText(extra.licenseKey, 64).toUpperCase() : undefined;
  const cleanOrderStatus = extra?.orderStatus;
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;

  // Prefer matching an existing lead by orderId first, then recent phone+intent (or same email on paid update)
  const existing =
    (cleanOrderId
      ? store.leads.find((l) => l.orderId && l.orderId.toUpperCase() === cleanOrderId)
      : undefined) ||
    store.leads.find(
      (l) =>
        l.intent === intent &&
        phoneDigits.length >= 8 &&
        l.phone.replace(/\D/g, '') === phoneDigits &&
        (new Date(l.createdAt).getTime() >= tenMinutesAgo ||
          (cleanOrderStatus === 'paid' && !l.licenseKey))
    );

  if (existing) {
    let changed = false;
    if (cleanName.length >= 2 && existing.name !== cleanName) {
      existing.name = cleanName;
      changed = true;
    }
    if (cleanEmail && existing.email !== cleanEmail) {
      existing.email = cleanEmail;
      changed = true;
    }
    if (cleanOrderId && existing.orderId !== cleanOrderId) {
      existing.orderId = cleanOrderId;
      changed = true;
    }
    if (cleanLicenseKey && existing.licenseKey !== cleanLicenseKey) {
      existing.licenseKey = cleanLicenseKey;
      changed = true;
    }
    if (cleanOrderStatus && existing.orderStatus !== cleanOrderStatus) {
      existing.orderStatus = cleanOrderStatus;
      changed = true;
    }
    if (changed) {
      return { record: existing, saved: saveStore(store) };
    }
    return { record: existing, saved: true };
  }

  const record: LeadRecord = {
    id: `LD-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
    name: cleanName,
    phone: cleanPhone,
    email: cleanEmail,
    orderId: cleanOrderId,
    licenseKey: cleanLicenseKey,
    orderStatus: cleanOrderStatus,
    intent,
    createdAt: new Date().toISOString(),
  };

  store.leads.unshift(record);
  if (store.leads.length > 1000) {
    store.leads = store.leads.slice(0, 1000);
  }
  const saved = saveStore(store);
  return { record, saved };
}

function getMpAccessToken(): string {
  return (process.env.MERCADOPAGO_ACCESS_TOKEN || '').trim();
}

function isLiveMercadoPagoConfigured(): boolean {
  return getMpAccessToken().length > 0;
}

function getAppBaseUrl(req: Request): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && isSafeHttpUrl(configured)) {
    return configured;
  }
  const protoHeader = req.get('x-forwarded-proto');
  const proto = protoHeader ? protoHeader.split(',')[0].trim() : req.protocol;
  const host = req.get('x-forwarded-host')?.split(',')[0].trim() || req.get('host') || `localhost:${PORT}`;
  const candidate = `${proto === 'https' ? 'https' : 'http'}://${host}`;
  return isSafeHttpUrl(candidate) ? candidate : `http://localhost:${PORT}`;
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getConfiguredInstallerUrl(): string | null {
  const url = (process.env.INSTALLER_DOWNLOAD_URL || '').trim();
  if (url && isSafeHttpUrl(url)) {
    return url;
  }
  return null;
}

function getConfiguredTrialInstallerUrl(): string | null {
  const trialUrl = (process.env.TRIAL_INSTALLER_DOWNLOAD_URL || '').trim();
  if (trialUrl && isSafeHttpUrl(trialUrl)) {
    return trialUrl;
  }
  return null;
}

function getLocalInstallerPath(filename = INSTALLER_FILENAME): string | null {
  if (!fs.existsSync(INSTALLERS_DIR)) {
    return null;
  }
  const resolved = path.resolve(INSTALLERS_DIR, filename);
  if (!resolved.startsWith(INSTALLERS_DIR + path.sep)) {
    return null;
  }
  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    return resolved;
  }
  return null;
}

function getLocalTrialInstallerPath(): string | null {
  return (
    getLocalInstallerPath('NextCore-PDV-Teste-Setup.exe') ||
    getLocalInstallerPath(INSTALLER_FILENAME)
  );
}

function hasRealInstallerBinary(): boolean {
  return Boolean(getConfiguredInstallerUrl() || getLocalInstallerPath());
}

function getSupportEmail(): string {
  return (process.env.SUPPORT_EMAIL || 'suporte@nextcoresistemas.com.br').trim();
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLen);
}

function normalizeEmail(value: unknown): string {
  return sanitizeText(value, 180).toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function digitsOnly(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\D/g, '');
}

function isValidPhone(phoneDigits: string): boolean {
  return phoneDigits.length >= 10 && phoneDigits.length <= 13;
}

function isValidCpfOrCnpj(docDigits: string): boolean {
  return docDigits.length === 11 || docDigits.length === 14;
}

function generateOrderId(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `NC-${stamp}${suffix}`;
}

function generateLicenseKey(prefix: 'NC' | 'NCT'): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const group = () => {
    const bytes = crypto.randomBytes(4);
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  };
  return `${prefix}-${group()}-${group()}-${group()}`;
}

function generateDownloadToken(): string {
  return crypto.randomBytes(24).toString('base64url');
}

function validateCustomerInput(body: Record<string, unknown>, requireBusiness = true): {
  ok: true;
  customer: CustomerInfo;
} | {
  ok: false;
  error: string;
} {
  const name = sanitizeText(body.name, 120);
  const businessName = sanitizeText(body.businessName, 120);
  const email = normalizeEmail(body.email);
  const phone = digitsOnly(body.phone);
  const doc = digitsOnly(body.document);

  if (name.length < 3) {
    return { ok: false, error: 'Informe seu nome completo (mínimo 3 caracteres).' };
  }
  if (requireBusiness && businessName.length < 2) {
    return { ok: false, error: 'Informe o nome da sua loja ou empresa.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Informe um endereço de e-mail válido.' };
  }
  if (!isValidPhone(phone)) {
    return { ok: false, error: 'Informe um WhatsApp ou telefone válido com DDD.' };
  }
  if (doc.length > 0 && !isValidCpfOrCnpj(doc)) {
    return { ok: false, error: 'CPF deve ter 11 dígitos ou CNPJ deve ter 14 dígitos.' };
  }

  return {
    ok: true,
    customer: {
      name,
      businessName: businessName || 'Comércio Local',
      email,
      phone,
      document: doc || undefined,
    },
  };
}

function serializeOrder(order: OrderRecord) {
  return {
    orderId: order.orderId,
    mode: order.mode,
    paymentMethod: order.paymentMethod,
    status: order.status,
    amount: order.amount,
    currency: order.currency,
    customerName: order.customer.name,
    businessName: order.customer.businessName,
    customerEmail: order.customer.email,
    mpInitPoint: order.mpInitPoint && isSafeHttpUrl(order.mpInitPoint) ? order.mpInitPoint : undefined,
    pixQrCode: order.status === 'pending' ? order.pixQrCode : undefined,
    pixQrCodeBase64: order.status === 'pending' ? order.pixQrCodeBase64 : undefined,
    pixExpiresAt: order.pixExpiresAt,
    licenseKey: order.status === 'paid' ? order.licenseKey : undefined,
    downloadUrl: order.status === 'paid' && order.downloadToken ? `/api/download/${order.downloadToken}` : undefined,
    downloadCount: order.downloadCount,
    hasBinaryInstaller: hasRealInstallerBinary(),
    createdAt: order.createdAt,
    paidAt: order.paidAt,
  };
}

function serializeTrial(trial: TrialRecord) {
  const msRemaining = Math.max(0, new Date(trial.expiresAt).getTime() - Date.now());
  const daysRemaining = Math.ceil(msRemaining / (1000 * 60 * 60 * 24));
  return {
    trialId: trial.trialId,
    customerName: trial.customer.name,
    businessName: trial.customer.businessName,
    customerEmail: trial.customer.email,
    licenseKey: trial.licenseKey,
    downloadUrl: `/api/download/${trial.downloadToken}`,
    downloadCount: trial.downloadCount,
    hasBinaryInstaller: hasRealInstallerBinary(),
    createdAt: trial.createdAt,
    expiresAt: trial.expiresAt,
    daysRemaining,
    isExpired: msRemaining <= 0,
  };
}

function approveOrder(order: OrderRecord, mpPaymentId?: string): void {
  if (order.status !== 'paid') {
    order.status = 'paid';
    order.paidAt = new Date().toISOString();
  }
  if (mpPaymentId) {
    order.mpPaymentId = mpPaymentId;
  }
  if (!order.licenseKey) {
    order.licenseKey = generateLicenseKey('NC');
  }
  if (!order.downloadToken) {
    order.downloadToken = generateDownloadToken();
  }
  order.updatedAt = new Date().toISOString();
  saveStore(store);
  if (order.customer?.name && order.customer?.phone) {
    recordLead(order.customer.name, order.customer.phone, 'buy', {
      email: order.customer.email,
      orderId: order.orderId,
      licenseKey: order.licenseKey,
      orderStatus: 'paid',
    });
  }
}

// Simple in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const current = rateBuckets.get(key);
    if (!current || now > current.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (current.count >= maxRequests) {
      res.status(429).json({ error: 'Muitas tentativas em pouco tempo. Aguarde alguns segundos e tente novamente.' });
      return;
    }
    current.count += 1;
    next();
  };
}

// Periodic cleanup of expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateBuckets.entries()) {
    if (now > value.resetAt) {
      rateBuckets.delete(key);
    }
  }
}, 5 * 60 * 1000).unref();

interface MercadoPagoPaymentResponse {
  id: number | string;
  status: string;
  status_detail?: string;
  transaction_amount?: number;
  currency_id?: string;
  external_reference?: string;
  date_of_expiration?: string;
  point_of_interaction?: {
    transaction_data?: {
      qr_code?: string;
      qr_code_base64?: string;
      ticket_url?: string;
    };
  };
}

async function fetchMercadoPagoPayment(paymentId: string): Promise<MercadoPagoPaymentResponse | null> {
  const token = getMpAccessToken();
  if (!token) return null;
  if (!/^\d{5,20}$/.test(paymentId)) return null;

  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    return null;
  }
  return (await response.json()) as MercadoPagoPaymentResponse;
}

async function syncOrderWithMercadoPago(order: OrderRecord): Promise<void> {
  if (order.mode !== 'mercadopago' || order.status === 'paid') {
    return;
  }
  const token = getMpAccessToken();
  if (!token) return;

  try {
    let mpPayment: MercadoPagoPaymentResponse | null = null;
    if (order.mpPaymentId) {
      mpPayment = await fetchMercadoPagoPayment(order.mpPaymentId);
    } else if (order.paymentMethod === 'checkout_pro') {
      const searchUrl = `https://api.mercadopago.com/v1/payments/search?external_reference=${encodeURIComponent(order.orderId)}&sort=date_created&criteria=desc&limit=5`;
      const res = await fetch(searchUrl, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { results?: MercadoPagoPaymentResponse[] };
        const approved = data.results?.find((p) => p.status === 'approved');
        mpPayment = approved || data.results?.[0] || null;
      }
    }

    if (!mpPayment) return;

    const amountOk = Number(mpPayment.transaction_amount) >= LIFETIME_PRICE_BRL - 0.01;
    const currencyOk = !mpPayment.currency_id || mpPayment.currency_id === 'BRL';
    const refOk = !mpPayment.external_reference || mpPayment.external_reference === order.orderId;

    if (mpPayment.status === 'approved' && amountOk && currencyOk && refOk) {
      approveOrder(order, String(mpPayment.id));
    } else if (mpPayment.status === 'rejected' || mpPayment.status === 'cancelled') {
      order.status = mpPayment.status === 'cancelled' ? 'cancelled' : 'rejected';
      order.mpPaymentId = String(mpPayment.id);
      order.updatedAt = new Date().toISOString();
      saveStore(store);
    }
  } catch (err) {
    console.error('Erro ao consultar pagamento no Mercado Pago:', err);
  }
}

function verifyMercadoPagoSignature(req: Request, dataId: string): boolean {
  const secret = (process.env.MERCADOPAGO_WEBHOOK_SECRET || '').trim();
  if (!secret) {
    // Signature secret not configured; webhook still verifies directly against Mercado Pago API.
    return true;
  }
  const xSignature = req.get('x-signature');
  const xRequestId = req.get('x-request-id');
  if (!xSignature || !xRequestId || !dataId) {
    return false;
  }

  let ts = '';
  let v1 = '';
  for (const part of xSignature.split(',')) {
    const [rawKey, rawValue] = part.split('=');
    const k = rawKey?.trim();
    const v = rawValue?.trim();
    if (k === 'ts' && v) ts = v;
    if (k === 'v1' && v) v1 = v;
  }
  if (!ts || !v1) return false;

  const manifest = `id:${dataId.toLowerCase()};request-id:${xRequestId};ts:${ts};`;
  const computed = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(v1, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

function buildLicenseDocument(params: {
  kind: 'vitalicia' | 'teste';
  licenseKey: string;
  customer: CustomerInfo;
  referenceId: string;
  issuedAt: string;
  expiresAt?: string;
}): string {
  const installerUrl = getConfiguredInstallerUrl();
  const lines = [
    '================================================================',
    '  NEXTCORE PDV — CERTIFICADO DE LICENÇA E INSTRUÇÕES DE USO',
    '================================================================',
    '',
    `Tipo de Licença : ${params.kind === 'vitalicia' ? 'VITALÍCIA (Pagamento Único)' : `TESTE GRÁTIS (${TRIAL_DAYS} DIAS)`}`,
    `Chave de Ativação: ${params.licenseKey}`,
    `Referência       : ${params.referenceId}`,
    `Titular          : ${params.customer.name}`,
    `Estabelecimento  : ${params.customer.businessName}`,
    `E-mail           : ${params.customer.email}`,
    `Emitida em       : ${new Date(params.issuedAt).toLocaleString('pt-BR')}`,
    params.expiresAt
      ? `Válida até       : ${new Date(params.expiresAt).toLocaleString('pt-BR')}`
      : 'Validade         : Vitalícia (sem mensalidade)',
    '',
    '----------------------------------------------------------------',
    '  ACESSO INICIAL (PRIMEIRO LOGIN)',
    '----------------------------------------------------------------',
    'Conta : admin',
    'Senha : admin',
    '',
    '----------------------------------------------------------------',
    '  PASSO A PASSO PARA INSTALAR E ATIVAR NO WINDOWS',
    '----------------------------------------------------------------',
    installerUrl
      ? `1. Baixe o instalador Windows (.exe) em:\n   ${installerUrl}`
      : `1. Execute o arquivo ${INSTALLER_FILENAME} no computador principal da loja.`,
    '2. Siga o assistente de instalação e abra o NextCore PDV.',
    '3. Entre com conta "admin" e senha "admin" no primeiro acesso.',
    '4. Configure sua empresa, impressora térmica e usuários em Configurações.',
    '5. Para conectar celulares, tablets ou outros caixas no Wi-Fi,',
    '   acesse Configurações -> Rede Local e escaneie o QR Code.',
    '',
    '----------------------------------------------------------------',
    '  RECURSOS INCLUSOS',
    '----------------------------------------------------------------',
    '- Frente de caixa (PDV) ágil com leitor de código de barras',
    '- Atalhos F1 a F6, múltiplas formas de pagamento e impressão térmica',
    '- Fechamento de caixa auditável com suprimento, sangria e cancelados',
    '- Vendas salvas / comandas e histórico com exportação PDF e CSV',
    '- Gestão Financeira, contas a pagar/receber e DRE profissional',
    '- Relatórios de produtos campeões, CMV e horários de pico',
    '- Bot WhatsApp automático com conexão QR Code e atraso anti-ban',
    '- Acesso simultâneo na rede Wi-Fi local via QR Code',
    '',
    'Suporte NextCore Sistemas:',
    `E-mail: ${getSupportEmail()}`,
    '',
    'Guarde este arquivo em local seguro.',
    '================================================================',
  ];
  return lines.join('\r\n');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Baseline security headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public runtime capabilities (no secrets exposed)
  app.get('/api/config/status', (_req: Request, res: Response) => {
    res.json({
      mercadoPagoConfigured: isLiveMercadoPagoConfigured(),
      hasBinaryInstaller: hasRealInstallerBinary(),
      priceBrl: LIFETIME_PRICE_BRL,
      trialDays: TRIAL_DAYS,
      supportEmail: getSupportEmail(),
    });
  });

  const isPublicHttpsUrl = (rawUrl: string): boolean => {
    try {
      const parsed = new URL(rawUrl);
      const host = parsed.hostname.toLowerCase();
      return (
        parsed.protocol === 'https:' &&
        host !== 'localhost' &&
        host !== '127.0.0.1' &&
        !host.endsWith('.local')
      );
    } catch {
      return false;
    }
  };

  // Create real Pix payment via Mercado Pago
  app.post('/api/checkout/pix', rateLimit(15, 60_000), async (req: Request, res: Response) => {
    if (!isLiveMercadoPagoConfigured()) {
      res.status(503).json({
        error: 'Integração com Mercado Pago não configurada no servidor (defina MERCADOPAGO_ACCESS_TOKEN).',
      });
      return;
    }

    const validated = validateCustomerInput(req.body as Record<string, unknown>, true);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const { customer } = validated;
    const orderId = generateOrderId();
    if (customer.name.length >= 2 && customer.phone.replace(/\D/g, '').length >= 8) {
      recordLead(customer.name, customer.phone, 'buy', {
        email: customer.email,
        orderId,
        orderStatus: 'pending',
      });
    }
    const nowIso = new Date().toISOString();
    const expiresIso = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    try {
      const token = getMpAccessToken();
      const baseUrl = getAppBaseUrl(req);
      const nameParts = customer.name.split(/\s+/);
      const firstName = nameParts[0] || 'Cliente';
      const lastName = nameParts.slice(1).join(' ') || 'NextCore';

      const payload: Record<string, unknown> = {
        transaction_amount: LIFETIME_PRICE_BRL,
        description: PRODUCT_NAME,
        payment_method_id: 'pix',
        external_reference: orderId,
        date_of_expiration: expiresIso,
        ...(isPublicHttpsUrl(baseUrl)
          ? { notification_url: `${baseUrl}/api/webhooks/mercadopago` }
          : {}),
        payer: {
          email: customer.email,
          first_name: firstName,
          last_name: lastName,
          ...(customer.document
            ? {
                identification: {
                  type: customer.document.length === 14 ? 'CNPJ' : 'CPF',
                  number: customer.document,
                },
              }
            : {}),
        },
      };

      const mpResponse = await fetch('https://api.mercadopago.com/v1/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Idempotency-Key': orderId,
        },
        body: JSON.stringify(payload),
      });

      const mpData = (await mpResponse.json()) as MercadoPagoPaymentResponse & {
        message?: string;
        cause?: unknown;
      };
      if (!mpResponse.ok) {
        console.error('Mercado Pago Pix error:', mpResponse.status, mpData.message || '', mpData.cause || '');
        res.status(502).json({
          error:
            'Não foi possível gerar a cobrança Pix no Mercado Pago. Confira os dados informados (e-mail e CPF/CNPJ) e tente novamente.',
        });
        return;
      }

      const txData = mpData.point_of_interaction?.transaction_data;
      if (!txData?.qr_code || !txData?.qr_code_base64) {
        console.error('Mercado Pago Pix response missing QR code data:', mpData.id, mpData.status);
        res.status(502).json({
          error: 'O Mercado Pago não retornou o QR Code Pix. Verifique se a chave Pix está ativa na sua conta Mercado Pago.',
        });
        return;
      }

      const order: OrderRecord = {
        orderId,
        mode: 'mercadopago',
        paymentMethod: 'pix',
        status: mpData.status === 'approved' ? 'paid' : 'pending',
        amount: LIFETIME_PRICE_BRL,
        currency: 'BRL',
        customer,
        mpPaymentId: String(mpData.id),
        pixQrCode: txData.qr_code,
        pixQrCodeBase64: txData.qr_code_base64,
        pixExpiresAt: mpData.date_of_expiration || expiresIso,
        downloadCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (order.status === 'paid') {
        approveOrder(order, String(mpData.id));
      }

      store.orders.push(order);
      saveStore(store);
      res.status(201).json(serializeOrder(order));
    } catch (err) {
      console.error('Falha de rede ao conectar no Mercado Pago:', err);
      res.status(502).json({ error: 'Falha ao comunicar com o Mercado Pago. Tente novamente em instantes.' });
    }
  });

  // Create real Checkout Pro preference (Card, Debit, Boleto, Pix)
  app.post('/api/checkout/preference', rateLimit(15, 60_000), async (req: Request, res: Response) => {
    if (!isLiveMercadoPagoConfigured()) {
      res.status(503).json({
        error: 'Integração com Mercado Pago não configurada no servidor (defina MERCADOPAGO_ACCESS_TOKEN).',
      });
      return;
    }

    const validated = validateCustomerInput(req.body as Record<string, unknown>, true);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const { customer } = validated;
    const orderId = generateOrderId();
    if (customer.name.length >= 2 && customer.phone.replace(/\D/g, '').length >= 8) {
      recordLead(customer.name, customer.phone, 'buy', {
        email: customer.email,
        orderId,
        orderStatus: 'pending',
      });
    }
    const nowIso = new Date().toISOString();
    const baseUrl = getAppBaseUrl(req);

    try {
      const token = getMpAccessToken();
      const canAutoReturn = isPublicHttpsUrl(baseUrl);
      const preferencePayload = {
        items: [
          {
            id: 'nextcore-pdv-vitalicia',
            title: PRODUCT_NAME,
            description: 'Licença vitalícia com liberação imediata do instalador para Windows.',
            quantity: 1,
            currency_id: 'BRL',
            unit_price: LIFETIME_PRICE_BRL,
          },
        ],
        payer: {
          name: customer.name,
          email: customer.email,
        },
        external_reference: orderId,
        ...(canAutoReturn
          ? {
              notification_url: `${baseUrl}/api/webhooks/mercadopago`,
              auto_return: 'approved',
            }
          : {}),
        back_urls: {
          success: `${baseUrl}/comprar?order_id=${encodeURIComponent(orderId)}&mp_status=approved`,
          pending: `${baseUrl}/comprar?order_id=${encodeURIComponent(orderId)}&mp_status=pending`,
          failure: `${baseUrl}/comprar?order_id=${encodeURIComponent(orderId)}&mp_status=failure`,
        },
        statement_descriptor: 'NEXTCORE PDV',
      };

      const mpResponse = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferencePayload),
      });

      const mpData = (await mpResponse.json()) as {
        id?: string;
        init_point?: string;
        message?: string;
        cause?: unknown;
      };
      if (!mpResponse.ok || !mpData.init_point) {
        console.error('Mercado Pago Preference error:', mpResponse.status, mpData.message || '', mpData.cause || '');
        res.status(502).json({
          error: 'Não foi possível criar o link de pagamento no Mercado Pago. Tente novamente em instantes.',
        });
        return;
      }

      const safeInitPoint = isSafeHttpUrl(mpData.init_point) ? mpData.init_point : undefined;
      if (!safeInitPoint) {
        res.status(502).json({ error: 'Resposta inválida do Mercado Pago ao criar o checkout.' });
        return;
      }

      const order: OrderRecord = {
        orderId,
        mode: 'mercadopago',
        paymentMethod: 'checkout_pro',
        status: 'pending',
        amount: LIFETIME_PRICE_BRL,
        currency: 'BRL',
        customer,
        mpPreferenceId: mpData.id,
        mpInitPoint: safeInitPoint,
        downloadCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      store.orders.push(order);
      saveStore(store);
      res.status(201).json(serializeOrder(order));
    } catch (err) {
      console.error('Erro ao criar preferência Mercado Pago:', err);
      res.status(502).json({ error: 'Falha ao conectar com o Mercado Pago.' });
    }
  });

  // Poll order status (always queries live Mercado Pago API while pending)
  app.get('/api/orders/:orderId/status', rateLimit(40, 60_000), async (req: Request, res: Response) => {
    const orderId = sanitizeText(req.params.orderId, 40).toUpperCase();
    if (!/^NC-[A-Z0-9]{6,16}$/.test(orderId)) {
      res.status(400).json({ error: 'Código de pedido inválido.' });
      return;
    }

    const order = store.orders.find((o) => o.orderId === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }

    await syncOrderWithMercadoPago(order);
    res.json(serializeOrder(order));
  });

  // Mercado Pago webhook endpoint
  app.post('/api/webhooks/mercadopago', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      type?: string;
      action?: string;
      data?: { id?: string | number };
    };
    const queryDataId = typeof req.query['data.id'] === 'string' ? req.query['data.id'] : '';
    const queryId = typeof req.query.id === 'string' ? req.query.id : '';
    const paymentId = sanitizeText(String(body.data?.id ?? queryDataId ?? queryId ?? ''), 32);
    const topic = sanitizeText(String(body.type ?? req.query.topic ?? req.query.type ?? ''), 40);

    if (!verifyMercadoPagoSignature(req, paymentId)) {
      res.status(401).json({ error: 'Assinatura de webhook inválida.' });
      return;
    }

    if (paymentId && (topic === 'payment' || topic === '' || body.action?.startsWith('payment.'))) {
      try {
        const mpPayment = await fetchMercadoPagoPayment(paymentId);
        if (mpPayment) {
          const externalRef = sanitizeText(mpPayment.external_reference, 40).toUpperCase();
          const order = store.orders.find(
            (o) => o.orderId === externalRef || (o.mpPaymentId && o.mpPaymentId === String(mpPayment.id))
          );
          if (order && order.mode === 'mercadopago') {
            const amountOk = Number(mpPayment.transaction_amount) >= LIFETIME_PRICE_BRL - 0.01;
            const currencyOk = !mpPayment.currency_id || mpPayment.currency_id === 'BRL';
            if (mpPayment.status === 'approved' && amountOk && currencyOk) {
              approveOrder(order, String(mpPayment.id));
            } else if (mpPayment.status === 'rejected' || mpPayment.status === 'cancelled') {
              order.status = mpPayment.status === 'cancelled' ? 'cancelled' : 'rejected';
              order.mpPaymentId = String(mpPayment.id);
              order.updatedAt = new Date().toISOString();
              saveStore(store);
            }
          }
        }
      } catch (err) {
        console.error('Erro ao processar webhook Mercado Pago:', err);
      }
    }

    res.status(200).json({ received: true });
  });

  // Instant 15-day free trial (no form required; optional recovery by trialId or email)
  app.post('/api/trials', rateLimit(20, 60_000), (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const existingTrialId = sanitizeText(body.trialId, 32).toUpperCase();
    const rawEmail = normalizeEmail(body.email);

    if (existingTrialId) {
      const byId = store.trials.find((t) => t.trialId.toUpperCase() === existingTrialId);
      if (byId) {
        res.status(200).json({
          alreadyRegistered: true,
          ...serializeTrial(byId),
        });
        return;
      }
    }

    if (rawEmail && isValidEmail(rawEmail)) {
      const byEmail = store.trials.find((t) => t.customer.email === rawEmail);
      if (byEmail) {
        res.status(200).json({
          alreadyRegistered: true,
          ...serializeTrial(byEmail),
        });
        return;
      }
    }

    const name = sanitizeText(body.name, 120) || 'Avaliação Direta';
    const businessName = sanitizeText(body.businessName, 120) || 'Estabelecimento em Teste';
    const email = rawEmail && isValidEmail(rawEmail) ? rawEmail : 'teste@local.nextcore';
    const phone = digitsOnly(body.phone);

    const now = new Date();
    const expires = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
    const trial: TrialRecord = {
      trialId: `TR-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      customer: { name, businessName, email, phone },
      licenseKey: generateLicenseKey('NCT'),
      downloadToken: generateDownloadToken(),
      downloadCount: 0,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    store.trials.push(trial);
    saveStore(store);
    res.status(201).json({
      alreadyRegistered: false,
      ...serializeTrial(trial),
    });
  });

  // Lookup existing purchase or trial (requires email + orderId or licenseKey)
  app.post('/api/licenses/lookup', rateLimit(15, 60_000), async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const email = normalizeEmail(body.email);
    const reference = sanitizeText(body.reference, 40).toUpperCase();

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Informe um e-mail válido.' });
      return;
    }
    if (reference.length < 6) {
      res.status(400).json({ error: 'Informe o número do pedido ou sua chave de licença.' });
      return;
    }

    const order = store.orders.find(
      (o) =>
        o.customer.email === email &&
        (o.orderId.toUpperCase() === reference || (o.licenseKey && o.licenseKey.toUpperCase() === reference))
    );

    if (order) {
      await syncOrderWithMercadoPago(order);
      res.json({
        kind: 'order',
        order: serializeOrder(order),
      });
      return;
    }

    const trial = store.trials.find(
      (t) =>
        t.customer.email === email &&
        (t.trialId.toUpperCase() === reference || t.licenseKey.toUpperCase() === reference)
    );

    if (trial) {
      res.json({
        kind: 'trial',
        trial: serializeTrial(trial),
      });
      return;
    }

    res.status(404).json({
      error: 'Nenhuma licença ou pedido encontrado para esse e-mail e código informados.',
    });
  });

  // Public real merchant testimonials (read)
  app.get('/api/testimonials', (_req: Request, res: Response) => {
    const items = store.testimonials.slice(0, 60).map((t) => ({
      id: t.id,
      authorName: t.authorName,
      businessName: t.businessName,
      segment: t.segment,
      cityState: t.cityState,
      rating: t.rating,
      quote: t.quote,
      verifiedPurchase: Boolean(t.verifiedPurchase),
      createdAt: t.createdAt,
    }));

    const totalCount = items.length;
    const verifiedCount = items.filter((t) => t.verifiedPurchase).length;
    const averageRating =
      totalCount > 0
        ? Math.round((items.reduce((acc, item) => acc + item.rating, 0) / totalCount) * 10) / 10
        : null;

    res.json({
      testimonials: items,
      totalCount,
      verifiedCount,
      averageRating,
    });
  });

  // Submit a real merchant testimonial (optional server-side order verification)
  app.post('/api/testimonials', rateLimit(5, 60_000), (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const authorName = sanitizeText(body.authorName, 60);
    const businessName = sanitizeText(body.businessName, 70);
    const segment = sanitizeText(body.segment, 40) || 'Comércio';
    const cityState = sanitizeText(body.cityState, 50);
    const quote = sanitizeText(body.quote, 420);
    const orderRef = sanitizeText(body.orderRef, 40).toUpperCase();
    const rawRating = Number(body.rating);

    if (authorName.length < 2) {
      res.status(400).json({ error: 'Informe seu nome (mínimo 2 caracteres).' });
      return;
    }
    if (businessName.length < 2) {
      res.status(400).json({ error: 'Informe o nome do seu comércio.' });
      return;
    }
    if (!Number.isInteger(rawRating) || rawRating < 1 || rawRating > 5) {
      res.status(400).json({ error: 'Escolha uma nota de 1 a 5 estrelas.' });
      return;
    }
    if (quote.length < 20) {
      res.status(400).json({ error: 'Escreva um depoimento com pelo menos 20 caracteres.' });
      return;
    }

    let verifiedPurchase = false;
    let verifiedOrderHash: string | undefined;

    if (orderRef.length > 0) {
      const matchedOrder = store.orders.find(
        (o) =>
          o.status === 'paid' &&
          (o.orderId.toUpperCase() === orderRef ||
            (o.licenseKey && o.licenseKey.toUpperCase() === orderRef))
      );

      if (!matchedOrder) {
        res.status(400).json({
          error:
            'Código de pedido ou chave não encontrado entre compras aprovadas. Corrija o código ou deixe em branco.',
        });
        return;
      }

      const hash = crypto
        .createHash('sha256')
        .update(matchedOrder.orderId.toUpperCase())
        .digest('hex');

      const alreadyReviewed = store.testimonials.some((t) => t.verifiedOrderHash === hash);
      if (alreadyReviewed) {
        res.status(409).json({
          error: 'Já existe uma avaliação verificada registrada para este pedido.',
        });
        return;
      }

      verifiedPurchase = true;
      verifiedOrderHash = hash;
    }

    const record: TestimonialRecord = {
      id: `TM-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
      authorName,
      businessName,
      segment,
      cityState,
      rating: rawRating,
      quote,
      verifiedPurchase,
      verifiedOrderHash,
      createdAt: new Date().toISOString(),
    };

    store.testimonials.unshift(record);
    if (store.testimonials.length > 200) {
      store.testimonials = store.testimonials.slice(0, 200);
    }
    saveStore(store);

    res.status(201).json({
      testimonial: {
        id: record.id,
        authorName: record.authorName,
        businessName: record.businessName,
        segment: record.segment,
        cityState: record.cityState,
        rating: record.rating,
        quote: record.quote,
        verifiedPurchase: record.verifiedPurchase,
        createdAt: record.createdAt,
      },
    });
  });

  // ------------------------------------------------------------------
  // Lead Capture (name + phone before buying or free trial download)
  // ------------------------------------------------------------------
  const ADMIN_SESSION_TTL_MS = 4 * 60 * 60 * 1000;
  const adminSessions = new Map<string, number>();

  function getEnvAdminPasscode(): string {
    return (process.env.ADMIN_PASSCODE || '').trim();
  }

  function hashPasscode(passcode: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
    return `${salt}:${derived}`;
  }

  function verifyScryptHash(passcode: string, storedHash: string): boolean {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex) return false;
    const derived = crypto.scryptSync(passcode, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }

  function verifyAdminPasscode(input: string): boolean {
    const envPasscode = getEnvAdminPasscode();
    if (envPasscode.length > 0) {
      const a = crypto.createHash('sha256').update(input).digest();
      const b = crypto.createHash('sha256').update(envPasscode).digest();
      return crypto.timingSafeEqual(a, b);
    }
    if (store.adminPasscodeHash) {
      return verifyScryptHash(input, store.adminPasscodeHash);
    }
    return false;
  }

  function issueAdminSession(): string {
    const now = Date.now();
    for (const [tok, exp] of adminSessions.entries()) {
      if (exp <= now) adminSessions.delete(tok);
    }
    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, now + ADMIN_SESSION_TTL_MS);
    return token;
  }

  function extractBearerToken(req: Request): string | null {
    const authHeader = req.get('authorization') || '';
    const match = /^Bearer\s+([a-f0-9]{32,128})$/i.exec(authHeader.trim());
    return match ? match[1] : null;
  }

  function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Sessão não autorizada. Informe a senha de acesso.' });
      return;
    }
    const expiresAt = adminSessions.get(token);
    if (!expiresAt || expiresAt <= Date.now()) {
      if (expiresAt) adminSessions.delete(token);
      res.status(401).json({ error: 'Sessão expirada. Entre novamente com a senha.' });
      return;
    }
    next();
  }

  app.post('/api/leads', rateLimit(20, 60_000), (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = sanitizeText(body.name, 80);
    const phone = sanitizeText(body.phone, 25);
    const digits = phone.replace(/\D/g, '');
    const rawIntent = typeof body.intent === 'string' ? body.intent : '';
    const intent: 'trial' | 'buy' | null =
      rawIntent === 'trial' || rawIntent === 'buy' ? rawIntent : null;

    if (name.length < 2) {
      res.status(400).json({ error: 'Informe seu nome completo (mínimo 2 caracteres).' });
      return;
    }
    if (digits.length < 8 || digits.length > 15) {
      res.status(400).json({ error: 'Informe um telefone ou WhatsApp válido com DDD.' });
      return;
    }
    if (!intent) {
      res.status(400).json({ error: 'Tipo de cadastro inválido.' });
      return;
    }

    const { record, saved } = recordLead(name, phone, intent);
    if (!saved) {
      res.status(500).json({
        error: 'Não foi possível gravar seu cadastro no servidor agora. Tente novamente.',
      });
      return;
    }

    res.status(201).json({ lead: record });
  });

  app.get('/api/admin/status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    syncStoreFromDisk();
    const needsSetup = getEnvAdminPasscode().length === 0 && !store.adminPasscodeHash;
    res.json({ needsSetup });
  });

  app.post('/api/admin/setup', rateLimit(10, 60_000), (req: Request, res: Response) => {
    if (getEnvAdminPasscode().length > 0 || store.adminPasscodeHash) {
      res.status(403).json({ error: 'A senha de administrador já está configurada.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const passcode = typeof body.password === 'string' ? body.password.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'Escolha uma senha com pelo menos 4 caracteres.' });
      return;
    }

    store.adminPasscodeHash = hashPasscode(passcode);
    saveStore(store);
    const token = issueAdminSession();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', rateLimit(10, 60_000), (req: Request, res: Response) => {
    if (getEnvAdminPasscode().length === 0 && !store.adminPasscodeHash) {
      res.status(409).json({
        error: 'Defina a senha de administrador no primeiro acesso.',
        needsSetup: true,
      });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const passcode = typeof body.password === 'string' ? body.password.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Senha incorreta. Tente novamente.' });
      return;
    }
    const token = issueAdminSession();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      adminSessions.delete(token);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/leads', requireAdminAuth, (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    syncStoreFromDisk();

    const leads: LeadRecord[] = store.leads.map((l) => {
      const phoneDigits = l.phone.replace(/\D/g, '');
      const matchedOrder =
        (l.orderId
          ? store.orders.find((o) => o.orderId.toUpperCase() === l.orderId?.toUpperCase())
          : undefined) ||
        (l.email
          ? store.orders.find(
              (o) => o.status === 'paid' && o.customer.email === l.email
            ) || store.orders.find((o) => o.customer.email === l.email)
          : undefined) ||
        (l.intent === 'buy' && phoneDigits.length >= 8
          ? store.orders.find(
              (o) => o.status === 'paid' && (o.customer?.phone || '').replace(/\D/g, '') === phoneDigits
            ) ||
            store.orders.find((o) => (o.customer?.phone || '').replace(/\D/g, '') === phoneDigits)
          : undefined);

      return {
        id: l.id,
        name: l.name,
        phone: l.phone,
        email: l.email || matchedOrder?.customer?.email || undefined,
        orderId: l.orderId || matchedOrder?.orderId || undefined,
        licenseKey:
          l.licenseKey || (matchedOrder?.status === 'paid' ? matchedOrder.licenseKey : undefined),
        orderStatus: l.orderStatus || matchedOrder?.status || undefined,
        intent: l.intent,
        createdAt: l.createdAt,
      };
    });

    // Include any checkout orders whose orderId/phone is not already present in leads
    const knownOrderIds = new Set(
      leads.map((l) => (l.orderId || '').toUpperCase()).filter(Boolean)
    );
    const knownBuyDigits = new Set(
      leads
        .filter((l) => l.intent === 'buy')
        .map((l) => l.phone.replace(/\D/g, ''))
        .filter((d) => d.length >= 8)
    );

    for (const order of store.orders) {
      const orderDigits = (order.customer?.phone || '').replace(/\D/g, '');
      const hasOrder = knownOrderIds.has(order.orderId.toUpperCase());
      const hasPhone = orderDigits.length >= 8 && knownBuyDigits.has(orderDigits);
      if (!hasOrder && !hasPhone) {
        knownOrderIds.add(order.orderId.toUpperCase());
        if (orderDigits.length >= 8) knownBuyDigits.add(orderDigits);
        leads.push({
          id: `ORD-${order.orderId}`,
          name: order.customer.name || 'Cliente',
          phone: order.customer.phone || '',
          email: order.customer.email || undefined,
          orderId: order.orderId,
          licenseKey: order.status === 'paid' ? order.licenseKey : undefined,
          orderStatus: order.status,
          intent: 'buy',
          createdAt: order.createdAt,
        });
      }
    }

    leads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const trialLeads = leads.filter((l) => l.intent === 'trial').length;
    const buyLeads = leads.filter((l) => l.intent === 'buy').length;
    const paidOrdersCount = store.orders.filter((o) => o.status === 'paid').length;

    res.json({
      leads,
      totalLeads: leads.length,
      trialLeads,
      buyLeads,
      paidOrdersCount,
    });
  });

  app.delete('/api/admin/leads/:id', requireAdminAuth, (req: Request, res: Response) => {
    syncStoreFromDisk();
    const id = sanitizeText(req.params.id, 30).toUpperCase();
    const index = store.leads.findIndex((l) => l.id.toUpperCase() === id);
    if (index === -1) {
      res.status(404).json({ error: 'Cadastro não encontrado.' });
      return;
    }
    store.leads.splice(index, 1);
    const saved = saveStore(store);
    if (!saved) {
      res.status(500).json({ error: 'Não foi possível salvar a alteração no servidor.' });
      return;
    }
    res.json({ ok: true });
  });

  // Direct 15-day free trial download (no signup, no key required)
  app.get('/api/download/trial', rateLimit(30, 60_000), (_req: Request, res: Response) => {
    const trialUrl = getConfiguredTrialInstallerUrl();
    if (trialUrl) {
      res.redirect(302, trialUrl);
      return;
    }

    const localTrialPath = getLocalTrialInstallerPath();
    if (localTrialPath) {
      res.download(localTrialPath, path.basename(localTrialPath));
      return;
    }

    const guide = [
      '================================================================',
      '  NEXTCORE PDV — VERSÃO DE TESTE GRÁTIS (15 DIAS)',
      '================================================================',
      '',
      'Nenhuma chave ou cadastro é necessário para testar.',
      '',
      'Como iniciar:',
      '1. Execute o instalador do NextCore PDV no computador Windows.',
      '2. Abra o sistema e use normalmente todos os módulos por 15 dias.',
      '3. Após o período de teste, adquira a licença vitalícia por R$ 49,99',
      '   (pagamento único via Mercado Pago).',
      '',
      `Suporte: ${getSupportEmail()}`,
      '================================================================',
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="NextCore-PDV-Teste-15-Dias.txt"');
    res.send(guide);
  });

  // Protected installer / license download endpoint
  app.get('/api/download/:token', rateLimit(20, 60_000), (req: Request, res: Response) => {
    const token = sanitizeText(req.params.token, 64);
    if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) {
      res.status(400).send('Token de download inválido.');
      return;
    }

    const order = store.orders.find((o) => o.downloadToken === token && o.status === 'paid');
    const trial = !order ? store.trials.find((t) => t.downloadToken === token) : undefined;

    if (!order && !trial) {
      res.status(403).send('Download não autorizado. Conclua o pagamento ou solicite um teste grátis de 15 dias.');
      return;
    }

    if (trial && new Date(trial.expiresAt).getTime() <= Date.now()) {
      res.status(403).send('Seu período de teste grátis de 15 dias expirou. Adquira a licença vitalícia por R$ 49,99.');
      return;
    }

    if (order) {
      order.downloadCount += 1;
      order.updatedAt = new Date().toISOString();
    } else if (trial) {
      trial.downloadCount += 1;
    }
    saveStore(store);

    const externalInstallerUrl = getConfiguredInstallerUrl();
    if (externalInstallerUrl && req.query.file !== 'license') {
      res.redirect(302, externalInstallerUrl);
      return;
    }

    const localInstallerPath = getLocalInstallerPath();
    if (localInstallerPath && req.query.file !== 'license') {
      res.download(localInstallerPath, INSTALLER_FILENAME);
      return;
    }

    const licenseKey = (order?.licenseKey || trial?.licenseKey || 'PENDENTE').replace(/[^A-Z0-9-]/g, '');
    const textContent = buildLicenseDocument({
      kind: order ? 'vitalicia' : 'teste',
      licenseKey,
      customer: order ? order.customer : trial!.customer,
      referenceId: order ? order.orderId : trial!.trialId,
      issuedAt: order ? order.paidAt || order.createdAt : trial!.createdAt,
      expiresAt: trial?.expiresAt,
    });

    const safeFilename = order
      ? `NextCore-PDV-Licenca-Vitalicia-${licenseKey}.txt`
      : `NextCore-PDV-Teste-15-Dias-${licenseKey}.txt`;

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.send(textContent);
  });

  // Health check for Hostinger / reverse proxies
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Unknown API route returns JSON 404
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint não encontrado.' });
  });

  const isProduction =
    process.env.NODE_ENV === 'production' || path.basename(__filename) === 'server.js';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const publicPath = path.resolve(__dirname, 'public');
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(publicPath)) {
      app.use(express.static(publicPath, { dotfiles: 'ignore', index: false }));
    }
    app.use(express.static(distPath, { dotfiles: 'ignore' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NextCore PDV server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
