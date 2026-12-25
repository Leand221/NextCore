import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import QRCode from 'qrcode';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const LIFETIME_PRICE_BRL = 98.9;
const TRIAL_DAYS = 15;
const PRODUCT_NAME = 'NextCore PDV — Licença Vitalícia';
const INSTALLER_FILENAME = 'NextCore-PDV-Setup.exe';

const DATA_DIR = path.resolve(__dirname, 'data');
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
  mode: 'mercadopago' | 'demo';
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

interface StoreData {
  orders: OrderRecord[];
  trials: TrialRecord[];
}

function ensureStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const initial: StoreData = { orders: [], trials: [] };
      fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      trials: Array.isArray(parsed.trials) ? parsed.trials : [],
    };
  } catch {
    return { orders: [], trials: [] };
  }
}

function saveStore(store: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

const store = ensureStore();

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
  return getConfiguredInstallerUrl();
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
    '  PASSO A PASSO PARA INSTALAR E ATIVAR NO WINDOWS',
    '----------------------------------------------------------------',
    installerUrl
      ? `1. Baixe o instalador Windows (.exe) em:\n   ${installerUrl}`
      : `1. Execute o arquivo ${INSTALLER_FILENAME} no computador principal da loja.`,
    '2. Siga o assistente de instalação e abra o NextCore PDV.',
    '3. Na primeira execução, informe sua chave de ativação acima.',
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

  // Create Pix payment via Mercado Pago (or clearly labeled demo preview when token is unset)
  app.post('/api/checkout/pix', rateLimit(15, 60_000), async (req: Request, res: Response) => {
    const validated = validateCustomerInput(req.body as Record<string, unknown>, true);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const { customer } = validated;
    const orderId = generateOrderId();
    const nowIso = new Date().toISOString();
    const expiresIso = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    if (isLiveMercadoPagoConfigured()) {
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
          notification_url: `${baseUrl}/api/webhooks/mercadopago`,
          date_of_expiration: expiresIso,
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

        const mpData = (await mpResponse.json()) as MercadoPagoPaymentResponse & { message?: string };
        if (!mpResponse.ok) {
          console.error('Mercado Pago Pix error:', mpResponse.status, mpData.message || '');
          res.status(502).json({
            error: 'Não foi possível gerar a cobrança Pix no Mercado Pago. Verifique os dados informados (como e-mail e CPF/CNPJ) ou as credenciais do Mercado Pago.',
          });
          return;
        }

        const txData = mpData.point_of_interaction?.transaction_data;
        const order: OrderRecord = {
          orderId,
          mode: 'mercadopago',
          paymentMethod: 'pix',
          status: mpData.status === 'approved' ? 'paid' : 'pending',
          amount: LIFETIME_PRICE_BRL,
          currency: 'BRL',
          customer,
          mpPaymentId: String(mpData.id),
          pixQrCode: txData?.qr_code,
          pixQrCodeBase64: txData?.qr_code_base64,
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
        return;
      } catch (err) {
        console.error('Falha de rede ao conectar no Mercado Pago:', err);
        res.status(502).json({ error: 'Falha ao comunicar com o Mercado Pago. Tente novamente em instantes.' });
        return;
      }
    }

    // Demo preview mode (only reachable when MERCADOPAGO_ACCESS_TOKEN is not configured)
    const demoPixPayload = `00020126580014BR.GOV.BCB.PIX0136DEMO-NEXTCORE-${orderId}520400005303986540598.905802BR5916NEXTCORE SISTEMA6009SAO PAULO62150511${orderId}6304DEMO`;
    const qrDataUrl = await QRCode.toDataURL(demoPixPayload, {
      margin: 1,
      width: 280,
      color: { dark: '#0B1120', light: '#FFFFFF' },
    });
    const base64Only = qrDataUrl.replace(/^data:image\/png;base64,/, '');

    const order: OrderRecord = {
      orderId,
      mode: 'demo',
      paymentMethod: 'pix',
      status: 'pending',
      amount: LIFETIME_PRICE_BRL,
      currency: 'BRL',
      customer,
      pixQrCode: demoPixPayload,
      pixQrCodeBase64: base64Only,
      pixExpiresAt: expiresIso,
      downloadCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.orders.push(order);
    saveStore(store);
    res.status(201).json(serializeOrder(order));
  });

  // Create Checkout Pro preference (Card, Debit, Boleto, Pix)
  app.post('/api/checkout/preference', rateLimit(15, 60_000), async (req: Request, res: Response) => {
    const validated = validateCustomerInput(req.body as Record<string, unknown>, true);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }

    const { customer } = validated;
    const orderId = generateOrderId();
    const nowIso = new Date().toISOString();
    const baseUrl = getAppBaseUrl(req);

    if (isLiveMercadoPagoConfigured()) {
      try {
        const token = getMpAccessToken();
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
          notification_url: `${baseUrl}/api/webhooks/mercadopago`,
          back_urls: {
            success: `${baseUrl}/comprar?order_id=${encodeURIComponent(orderId)}&mp_status=approved`,
            pending: `${baseUrl}/comprar?order_id=${encodeURIComponent(orderId)}&mp_status=pending`,
            failure: `${baseUrl}/comprar?order_id=${encodeURIComponent(orderId)}&mp_status=failure`,
          },
          auto_return: 'approved',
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

        const mpData = (await mpResponse.json()) as { id?: string; init_point?: string; sandbox_init_point?: string; message?: string };
        if (!mpResponse.ok || !mpData.init_point) {
          console.error('Mercado Pago Preference error:', mpResponse.status, mpData.message || '');
          res.status(502).json({
            error: 'Não foi possível criar o link de pagamento no Mercado Pago. Confira a configuração da chave de acesso.',
          });
          return;
        }

        const safeInitPoint = isSafeHttpUrl(mpData.init_point) ? mpData.init_point : undefined;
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
        return;
      } catch (err) {
        console.error('Erro ao criar preferência Mercado Pago:', err);
        res.status(502).json({ error: 'Falha ao conectar com o Mercado Pago.' });
        return;
      }
    }

    // Demo preview mode when MERCADOPAGO_ACCESS_TOKEN is not set
    const order: OrderRecord = {
      orderId,
      mode: 'demo',
      paymentMethod: 'checkout_pro',
      status: 'pending',
      amount: LIFETIME_PRICE_BRL,
      currency: 'BRL',
      customer,
      downloadCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.orders.push(order);
    saveStore(store);
    res.status(201).json(serializeOrder(order));
  });

  // Poll order status (queries live Mercado Pago API when applicable)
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

  // Demo-only approval route: strictly blocked whenever live Mercado Pago credentials are configured
  app.post('/api/orders/:orderId/simulate-approve', rateLimit(10, 60_000), (req: Request, res: Response) => {
    if (isLiveMercadoPagoConfigured()) {
      res.status(403).json({
        error: 'Aprovação simulada desativada porque a integração real com Mercado Pago está ativa.',
      });
      return;
    }

    const orderId = sanitizeText(req.params.orderId, 40).toUpperCase();
    const order = store.orders.find((o) => o.orderId === orderId);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    if (order.mode !== 'demo') {
      res.status(403).json({ error: 'Apenas pedidos de demonstração podem ser aprovados manualmente.' });
      return;
    }

    approveOrder(order);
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
      '3. Após o período de teste, adquira a licença vitalícia por R$ 98,90',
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
      res.status(403).send('Seu período de teste grátis de 15 dias expirou. Adquira a licença vitalícia por R$ 98,90.');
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
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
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
