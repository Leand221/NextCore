import { MessageCircle } from 'lucide-react';
import { buildSupportWhatsAppUrl, SUPPORT_WHATSAPP_DISPLAY } from '../data/productData';

interface FooterProps {
  supportEmail: string;
  onNavigateHome: (sectionId?: string) => void;
  onBuyClick: () => void;
  onTrialPageClick: () => void;
  onLookupClick: () => void;
  onAdminClick: () => void;
}

export function Footer({
  supportEmail,
  onNavigateHome,
  onBuyClick,
  onTrialPageClick,
  onLookupClick,
  onAdminClick,
}: FooterProps) {
  return (
    <footer className="bg-white border-t border-slate-200 py-12">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <span
            className="text-lg font-extrabold tracking-tight text-[#0B1120]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            NextCore PDV
          </span>
          <p className="mt-1.5 text-sm text-slate-500">
            Frente de caixa, estoque, financeiro DRE e bot WhatsApp para o varejo.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Suporte: {supportEmail}
          </p>
          <a
            href={buildSupportWhatsAppUrl('Olá! Preciso de suporte sobre o NextCore PDV.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-600 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp: {SUPPORT_WHATSAPP_DISPLAY}</span>
          </a>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
          <a
            href="/#recursos"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('recursos');
            }}
            className="hover:text-[#0B1120] transition-colors"
          >
            Recursos
          </a>
          <a
            href="/#telas"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('telas');
            }}
            className="hover:text-[#0B1120] transition-colors"
          >
            Telas
          </a>
          <a
            href="/#preco"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome('preco');
            }}
            className="hover:text-[#0B1120] transition-colors"
          >
            Preço
          </a>
          <button
            type="button"
            onClick={onTrialPageClick}
            className="hover:text-[#0B1120] transition-colors cursor-pointer"
          >
            Teste 15 dias
          </button>
          <button
            type="button"
            onClick={onBuyClick}
            className="hover:text-[#0B1120] transition-colors cursor-pointer"
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={onLookupClick}
            className="hover:text-[#0B1120] transition-colors cursor-pointer"
          >
            Recuperar licença
          </button>
          <a
            href={buildSupportWhatsAppUrl('Olá! Tenho uma dúvida sobre o NextCore PDV.')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald-700 hover:text-emerald-600 transition-colors"
          >
            WhatsApp
          </a>
        </nav>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
        <span>© {new Date().getFullYear()} NextCore Sistemas. Todos os direitos reservados.</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Pagamento processado com segurança via Mercado Pago.</span>
          <button
            type="button"
            onClick={onAdminClick}
            className="text-slate-400 hover:text-[#0B1120] transition-colors cursor-pointer"
          >
            Área de cadastros
          </button>
        </div>
      </div>
    </footer>
  );
}
