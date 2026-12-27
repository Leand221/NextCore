import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  MessageCircle,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { OrderResponse, PaymentMethod } from '../types';
import {
  buildSupportWhatsAppUrl,
  formatBrl,
  SUPPORT_WHATSAPP_DISPLAY,
} from '../data/productData';
import { FirstAccessCredentials } from './FirstAccessCredentials';

interface CheckoutPageProps {
  initialOrderId?: string | null;
  initialName?: string;
  initialPhone?: string;
  onBackHome: () => void;
  onGoToTrial: () => void;
}

export function CheckoutPage({
  initialOrderId,
  initialName = '',
  initialPhone = '',
  onBackHome,
  onGoToTrial,
}: CheckoutPageProps) {
  const [name, setName] = useState(initialName);
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(initialPhone);
  const [document, setDocument] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  const readJsonResponse = async (res: Response): Promise<{ ok: boolean; data: Record<string, unknown> | null; isHtml: boolean }> => {
    const contentType = res.headers.get('content-type') || '';
    const text = await res.text();
    if (!text) {
      return { ok: res.ok, data: null, isHtml: false };
    }
    if (contentType.includes('application/json') || text.trimStart().startsWith('{')) {
      try {
        return { ok: res.ok, data: JSON.parse(text) as Record<string, unknown>, isHtml: false };
      } catch {
        return { ok: res.ok, data: null, isHtml: false };
      }
    }
    return { ok: res.ok, data: null, isHtml: true };
  };

  const checkOrderStatus = useCallback(async (orderId: string, silent = false) => {
    if (!silent) setChecking(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`);
      const parsed = await readJsonResponse(res);
      if (parsed.isHtml || !parsed.data) {
        if (!silent) {
          setError(
            `O servidor de pagamentos respondeu de forma inesperada (HTTP ${res.status}). Verifique se o Node.js (server.js) está ativo na Hostinger.`
          );
        }
        return;
      }
      if (!parsed.ok) {
        if (!silent) {
          setError(
            typeof parsed.data.error === 'string'
              ? parsed.data.error
              : 'Não foi possível verificar o pagamento.'
          );
        }
        return;
      }
      setOrder(parsed.data as unknown as OrderResponse);
    } catch {
      if (!silent) setError('Erro de conexão ao consultar o status do pagamento.');
    } finally {
      if (!silent) setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (initialOrderId && !order) {
      void checkOrderStatus(initialOrderId);
    }
  }, [initialOrderId, order, checkOrderStatus]);

  useEffect(() => {
    if (!order || order.status !== 'pending') return;
    const timer = window.setInterval(() => {
      void checkOrderStatus(order.orderId, true);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [order, checkOrderStatus]);

  const handleCopy = async (text: string, type: 'pix' | 'link' | 'key') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'pix') {
        setCopiedPix(true);
        window.setTimeout(() => setCopiedPix(false), 2000);
      } else if (type === 'link') {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedKey(true);
        window.setTimeout(() => setCopiedKey(false), 2000);
      }
    } catch {
      // Ignore if clipboard blocked
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const endpoint =
      paymentMethod === 'pix' ? '/api/checkout/pix' : '/api/checkout/preference';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, businessName, email, phone, document }),
      });
      const parsed = await readJsonResponse(res);
      if (parsed.isHtml) {
        setError(
          res.status === 404 || res.status === 405
            ? `A rota ${endpoint} não respondeu (HTTP ${res.status}). Na Hostinger, o site precisa rodar como aplicativo Node.js com Entry file "server.js" e Start command "npm start" (não apenas pasta estática dist).`
            : `O servidor retornou uma página HTML inesperada (HTTP ${res.status}). Confira os logs do Node.js na Hostinger.`
        );
        return;
      }
      if (!parsed.data) {
        setError(`Resposta vazia ou inválida do servidor de pagamentos (HTTP ${res.status}).`);
        return;
      }
      if (!parsed.ok) {
        setError(
          typeof parsed.data.error === 'string'
            ? parsed.data.error
            : 'Erro ao iniciar pagamento. Verifique os dados.'
        );
        return;
      }
      setOrder(parsed.data as unknown as OrderResponse);
    } catch {
      setError('Falha de rede ao conectar com o servidor de pagamentos.');
    } finally {
      setSubmitting(false);
    }
  };

  const isPaid = order?.status === 'paid';
  const isRejectedOrCancelled =
    order?.status === 'rejected' || order?.status === 'cancelled' || order?.status === 'expired';
  const fullDownloadUrl =
    order?.downloadUrl && typeof window !== 'undefined'
      ? `${window.location.origin}${order.downloadUrl}`
      : order?.downloadUrl || '';

  return (
    <div className="py-10 sm:py-16 bg-[#F8FAFC] min-h-[calc(100vh-4rem)]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B1120] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para a página inicial</span>
        </button>

        <div className="mt-8 grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Summary */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-6 sm:p-7 text-white space-y-5">
              <div>
                <p className="text-xs font-medium text-emerald-300">
                  Promoção 62% OFF · Pagamento único
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                  NextCore PDV
                </h1>
                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                  Após a confirmação do pagamento no Mercado Pago, o link para baixar o programa
                  é liberado automaticamente nesta página.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-end justify-between gap-4">
                <div>
                  <span className="text-sm text-slate-300 block">Valor promocional</span>
                  <span className="text-xs text-emerald-300">Economize R$ 79,91 hoje</span>
                </div>
                <div className="text-right">
                  <span className="block font-mono tabular-nums text-sm text-slate-400 line-through">
                    De R$ 129,90
                  </span>
                  <span className="font-mono tabular-nums text-3xl font-semibold text-white">
                    R$ 49,99
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2.5 text-sm text-slate-200">
                {[
                  'Integração com maquininha no fluxo de venda',
                  'Sem mensalidade ou renovação anual',
                  'Todos os módulos inclusos (PDV, DRE, Estoque, Bot WhatsApp)',
                  'Acesso em rede local Wi-Fi sem taxa por terminal',
                  'Link de download liberado logo após o pagamento',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-4">
              <span className="text-sm text-slate-600">Prefere testar antes?</span>
              <button
                type="button"
                onClick={onGoToTrial}
                className="text-sm font-semibold text-[#4338CA] hover:underline whitespace-nowrap cursor-pointer"
              >
                Ir para teste 15 dias
              </button>
            </div>

            <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-3">
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Dúvidas na hora de comprar?
                </p>
                <p className="mt-0.5 text-xs text-emerald-900/80">
                  Suporte direto pelo WhatsApp{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {SUPPORT_WHATSAPP_DISPLAY}
                  </span>
                </p>
              </div>
              <a
                href={buildSupportWhatsAppUrl(
                  'Olá! Tenho uma dúvida antes de finalizar a compra do NextCore PDV.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tirar dúvida no WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Payment / Unlocked download card */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {error}
              </div>
            )}

            {/* Step 1: Form */}
            {!order && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0B1120]">
                    Finalizar compra via Mercado Pago
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Escolha Pix ou Cartão / Boleto para gerar o pagamento.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pix')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'pix'
                        ? 'border-[#4338CA] bg-[#4338CA]/5 text-[#0B1120]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <QrCode className="w-4 h-4 text-[#4338CA]" />
                      <span>Pix</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">Liberação imediata</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('checkout_pro')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'checkout_pro'
                        ? 'border-[#4338CA] bg-[#4338CA]/5 text-[#0B1120]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <CreditCard className="w-4 h-4 text-[#4338CA]" />
                      <span>Cartão / Boleto</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">Checkout Pro</p>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="pg-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome completo
                    </label>
                    <input
                      id="pg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Seu nome"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                    />
                  </div>
                  <div>
                    <label htmlFor="pg-business" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome da loja / empresa
                    </label>
                    <input
                      id="pg-business"
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ex.: Mercado Central"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    E-mail (para recuperar o link depois)
                  </label>
                  <input
                    id="pg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@sualoja.com.br"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="pg-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp com DDD
                    </label>
                    <input
                      id="pg-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(11) 99999-9999"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                    />
                  </div>
                  <div>
                    <label htmlFor="pg-doc" className="block text-xs font-semibold text-slate-700 mb-1">
                      CPF ou CNPJ (opcional)
                    </label>
                    <input
                      id="pg-doc"
                      type="text"
                      value={document}
                      onChange={(e) => setDocument(e.target.value)}
                      placeholder="Somente números"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-[#4338CA]/15"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Gerando pagamento...</span>
                    </>
                  ) : paymentMethod === 'pix' ? (
                    <>
                      <QrCode className="w-4 h-4" />
                      <span>Gerar QR Code Pix — R$ 49,99</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Pagar com Mercado Pago — R$ 49,99</span>
                    </>
                  )}
                </button>

                <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Confirmação verificada diretamente no Mercado Pago</span>
                </p>
              </form>
            )}

            {/* Step 2: Pending Payment */}
            {order && !isPaid && !isRejectedOrCancelled && (
              <div className="space-y-5">
                <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Pedido</p>
                    <p className="font-mono font-semibold text-[#0B1120]">{order.orderId}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Total</p>
                    <p className="font-mono tabular-nums font-bold text-[#0B1120]">
                      {formatBrl(order.amount)}
                    </p>
                  </div>
                </div>

                {order.paymentMethod === 'pix' && order.pixQrCodeBase64 && (
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="p-3 bg-white border border-slate-200 rounded-2xl">
                      <img
                        src={`data:image/png;base64,${order.pixQrCodeBase64}`}
                        alt="QR Code Pix Mercado Pago"
                        className="w-52 h-52 object-contain"
                      />
                    </div>
                    <p className="text-sm text-slate-600 max-w-md">
                      Pague pelo aplicativo do seu banco. Assim que o Mercado Pago confirmar, o
                      link de download do NextCore PDV aparece aqui automaticamente.
                    </p>

                    {order.pixQrCode && (
                      <div className="w-full space-y-2">
                        <input
                          type="text"
                          readOnly
                          aria-label="Código Pix copia e cola"
                          value={order.pixQrCode}
                          className="w-full px-3 py-2 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => void handleCopy(order.pixQrCode!, 'pix')}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-[#0B1120] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                        >
                          {copiedPix ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-600" />
                              <span>Código Pix copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copiar código Pix</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {order.paymentMethod === 'checkout_pro' && (
                  <div className="space-y-4 text-center py-2">
                    <p className="text-sm text-slate-600">
                      Conclua o pagamento no ambiente seguro do Mercado Pago. Ao finalizar, você
                      volta para esta página com o link liberado.
                    </p>
                    {order.mpInitPoint ? (
                      <a
                        href={order.mpInitPoint}
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg transition-colors"
                      >
                        <span>Abrir checkout Mercado Pago</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3">
                        Não foi possível gerar o link do Checkout Pro. Volte e tente novamente ou
                        escolha pagar com Pix.
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => void checkOrderStatus(order.orderId)}
                    disabled={checking}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-[#4338CA] bg-[#4338CA]/10 hover:bg-[#4338CA]/15 rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
                    <span>{checking ? 'Verificando...' : 'Já paguei, liberar meu download'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOrder(null);
                      setError('');
                    }}
                    className="w-full py-2 text-xs text-slate-500 hover:text-[#0B1120] transition-colors cursor-pointer"
                  >
                    Voltar e alterar forma de pagamento
                  </button>
                </div>
              </div>
            )}

            {/* Rejected / Cancelled */}
            {order && isRejectedOrCancelled && (
              <div className="space-y-4 text-center py-6">
                <p className="text-base font-semibold text-rose-700">
                  O pagamento do pedido {order.orderId} não foi aprovado.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrder(null);
                    setError('');
                  }}
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-lg cursor-pointer"
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {/* Step 3: Paid — Unlocked Download Link! */}
            {order && isPaid && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-lg font-bold text-emerald-950">
                      Pagamento aprovado! Link liberado
                    </h2>
                    <p className="mt-0.5 text-sm text-emerald-900/80">
                      Pedido {order.orderId} confirmado. Clique abaixo para baixar o NextCore PDV.
                    </p>
                  </div>
                </div>

                {order.downloadUrl && (
                  <div className="space-y-3">
                    <a
                      href={order.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 text-base font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-xl transition-colors"
                    >
                      <Download className="w-5 h-5" />
                      <span>Baixar NextCore PDV</span>
                    </a>

                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-600">
                        Link direto liberado para download
                      </p>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          aria-label="Link direto de download"
                          value={fullDownloadUrl}
                          className="flex-1 min-w-0 px-3 py-2 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => void handleCopy(fullDownloadUrl, 'link')}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B1120] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          {copiedLink ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {order.hasBinaryInstaller && (
                      <a
                        href={`${order.downloadUrl}?file=license`}
                        download
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B1120]"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Baixar comprovante da licença (.txt)</span>
                      </a>
                    )}
                  </div>
                )}

                <FirstAccessCredentials />

                {order.licenseKey && (
                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">Chave vitalícia do pedido</p>
                      <code className="font-mono text-sm font-semibold text-[#0B1120]">
                        {order.licenseKey}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopy(order.licenseKey!, 'key')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copiada</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-600">
                    Precisa de ajuda para instalar ou ativar? Fale no WhatsApp{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#0B1120]">
                      {SUPPORT_WHATSAPP_DISPLAY}
                    </span>
                  </p>
                  <a
                    href={buildSupportWhatsAppUrl(
                      `Olá! Acabei de comprar o NextCore PDV (pedido ${order.orderId}) e preciso de suporte.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Suporte no WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
