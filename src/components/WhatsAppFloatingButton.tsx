import { MessageCircle } from 'lucide-react';
import { buildSupportWhatsAppUrl, SUPPORT_WHATSAPP_DISPLAY } from '../data/productData';

interface WhatsAppFloatingButtonProps {
  context: 'home' | 'trial' | 'buy';
}

const CONTEXT_MESSAGES: Record<WhatsAppFloatingButtonProps['context'], string> = {
  home: 'Olá! Tenho uma dúvida sobre o NextCore PDV.',
  trial: 'Olá! Estou baixando o teste grátis de 15 dias do NextCore PDV e preciso de ajuda.',
  buy: 'Olá! Estou na página de compra do NextCore PDV e tenho uma dúvida.',
};

export function WhatsAppFloatingButton({ context }: WhatsAppFloatingButtonProps) {
  const href = buildSupportWhatsAppUrl(CONTEXT_MESSAGES[context]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Falar no WhatsApp ${SUPPORT_WHATSAPP_DISPLAY}`}
      className="fixed bottom-5 right-5 z-40 group inline-flex items-center gap-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_12px_32px_-8px_rgba(5,150,105,0.6)] transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 pl-3.5 pr-4 py-3 sm:px-4"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-sm font-semibold whitespace-nowrap hidden sm:inline">
        Suporte WhatsApp
      </span>
      <span className="text-sm font-semibold whitespace-nowrap sm:hidden">WhatsApp</span>
    </a>
  );
}
