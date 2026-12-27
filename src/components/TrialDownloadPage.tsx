import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  MessageCircle,
  Monitor,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import {
  buildSupportWhatsAppUrl,
  SCREENSHOTS,
  SUPPORT_WHATSAPP_DISPLAY,
} from '../data/productData';
import { FirstAccessCredentials } from './FirstAccessCredentials';

interface TrialDownloadPageProps {
  hasBinaryInstaller: boolean;
  downloadUnlocked: boolean;
  onRequestDownloadGate: () => void;
  onBackHome: () => void;
  onGoToBuy: () => void;
}

export function TrialDownloadPage({
  hasBinaryInstaller,
  downloadUnlocked,
  onRequestDownloadGate,
  onBackHome,
  onGoToBuy,
}: TrialDownloadPageProps) {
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
          {/* Left: Download CTA and steps */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-sm font-medium text-[#4338CA]">
                Teste grátis · 15 dias · Sem chave e sem cartão
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1120]">
                Baixar NextCore PDV para teste
              </h1>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                O programa completo está liberado para download direto. Instale no computador
                da loja e teste frente de caixa, estoque, DRE e bot WhatsApp por 15 dias.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0B1120]">
                    {hasBinaryInstaller
                      ? 'NextCore PDV — Instalador Windows (.exe)'
                      : 'NextCore PDV — Pacote de Teste 15 Dias'}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Windows 10 ou 11 (64 bits) · Sem cartão · Sem chave
                  </p>
                </div>
              </div>

              {downloadUnlocked ? (
                <a
                  href="/api/download/trial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 text-base font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-xl transition-colors"
                >
                  <Download className="w-5 h-5" />
                  <span>Baixar programa teste (15 dias)</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onRequestDownloadGate}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 text-base font-semibold text-white bg-[#4338CA] hover:bg-[#3730A3] rounded-xl transition-colors cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                  <span>Informar nome e WhatsApp para baixar</span>
                </button>
              )}

              <FirstAccessCredentials />

              <div className="pt-5 border-t border-slate-100 space-y-3">
                <p className="text-xs font-semibold text-slate-500">Como instalar em 3 passos</p>
                <div className="space-y-2.5 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#4338CA] mt-0.5">01</span>
                    <span>Baixe o arquivo pelo botão acima no computador principal da loja.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#4338CA] mt-0.5">02</span>
                    <span>Execute o instalador e conclua o assistente do Windows.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#4338CA] mt-0.5">03</span>
                    <span>
                      Abra o NextCore PDV e entre com conta{' '}
                      <code className="font-mono font-semibold text-[#0B1120]">admin</code> e senha{' '}
                      <code className="font-mono font-semibold text-[#0B1120]">admin</code>.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <Monitor className="w-4 h-4 text-[#4338CA] mt-0.5 shrink-0" />
                <span>Windows 10/11, leitor de barras e impressora térmica.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Wifi className="w-4 h-4 text-[#4338CA] mt-0.5 shrink-0" />
                <span>Conecte celulares e caixas extras no Wi-Fi via QR Code.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>Dados salvos localmente no computador da loja.</span>
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Dúvidas na instalação ou no teste grátis?
                </p>
                <p className="mt-0.5 text-sm text-emerald-900/80">
                  Fale direto no nosso WhatsApp{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {SUPPORT_WHATSAPP_DISPLAY}
                  </span>{' '}
                  para receber suporte rápido.
                </p>
              </div>
              <a
                href={buildSupportWhatsAppUrl(
                  'Olá! Estou testando o NextCore PDV (15 dias grátis) e tenho uma dúvida na instalação.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chamar no WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Preview + Upgrade block */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-2">
              <img
                src={SCREENSHOTS.pdv}
                alt="Prévia da frente de caixa do NextCore PDV"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-xl object-cover"
              />
            </div>

            <div className="rounded-2xl bg-[#0B1120] border border-slate-800 p-6 text-white space-y-4">
              <div>
                <p className="text-xs font-medium text-emerald-300">
                  Promoção 62% OFF · Pagamento único
                </p>
                <h3 className="mt-1 text-lg font-bold">
                  Quer garantir o programa definitivo?
                </h3>
                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                  Aproveite o valor promocional via Mercado Pago e libere o link definitivo do
                  instalador na hora.
                </p>
              </div>

              <div>
                <p className="font-mono tabular-nums text-sm text-slate-400 line-through">
                  De R$ 129,90
                </p>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono tabular-nums text-3xl font-semibold">R$ 49,99</span>
                  <span className="text-xs text-emerald-300">Economize R$ 79,91</span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Integração com maquininha no fluxo de venda</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Pix com liberação imediata</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Link definitivo para baixar quando precisar</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToBuy}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg transition-colors cursor-pointer"
              >
                <span>Garantir por R$ 49,99</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
