import type { ProductScreen } from '../types';

export const SCREENSHOTS = {
  login: '/assets/aistudio/Captura_de_tela_2026-12-25_170014_840151f0.png',
  sidebar: '/assets/aistudio/Captura_de_tela_2026-12-25_170213_cb22fde4.png',
  dashboard: '/assets/aistudio/Captura_de_tela_2026-12-25_170228_ea73ee86.png',
  dre: '/assets/aistudio/Captura_de_tela_2026-12-25_170242_e54c2165.png',
  pdv: '/assets/aistudio/Captura_de_tela_2026-12-25_170257_fbf4551b.png',
  closing: '/assets/aistudio/Captura_de_tela_2026-12-25_170317_372cbf94.png',
  savedSales: '/assets/aistudio/Captura_de_tela_2026-12-25_170412_bb45ddb1.png',
  history: '/assets/aistudio/Captura_de_tela_2026-12-25_170425_92fba803.png',
  reports: '/assets/aistudio/Captura_de_tela_2026-12-25_170438_eb8e55e0.png',
  whatsappQr: '/assets/aistudio/Captura_de_tela_2026-12-25_170457_a9535037.png',
  whatsappSchedule: '/assets/aistudio/Captura_de_tela_2026-12-25_170509_3b1e159a.png',
  network: '/assets/aistudio/Captura_de_tela_2026-12-25_170539_099acb28.png',
} as const;

export const PRODUCT_SCREENS: ProductScreen[] = [
  {
    id: 'pdv',
    tabLabel: 'PDV Ágil',
    title: 'Frente de caixa feita para atendimento rápido no balcão',
    subtitle:
      'Busque por nome, código interno ou leitor de código de barras. Filtre promoções e itens em estoque com um clique e finalize a venda usando atalhos de teclado.',
    image: SCREENSHOTS.pdv,
    alt: 'Tela de venda do NextCore PDV com grade de produtos, filtros de categoria e carrinho lateral com atalhos F1 a F6',
    secondaryImage: SCREENSHOTS.savedSales,
    secondaryAlt: 'Tela de Vendas Salvas e comandas abertas no NextCore PDV',
    secondaryCaption: 'Vendas salvas / comandas para resgatar mesas e rascunhos direto no caixa',
    highlights: [
      'Atalhos F1 (Limpar), F2 (Finalizar), F3 (Desconto), F4 (Salvar), F5 (Orçamento) e F6 (Cliente)',
      'Botões rápidos de Suprimento, Sangria, Itens Cancelados e Fechar Caixa',
      'Múltiplas formas de pagamento na mesma venda (Dinheiro, Pix, Crédito e Débito)',
      'Impressão térmica e controle de estoque em tempo real a cada item vendido',
    ],
  },
  {
    id: 'dashboard',
    tabLabel: 'Dashboard',
    title: 'Resumo diário de faturamento, lucro e saúde do estoque',
    subtitle:
      'Acompanhe o desempenho da loja em uma visão clara logo ao abrir o sistema, com alertas de produtos zerados, contas pendentes e evolução dos últimos 7 dias.',
    image: SCREENSHOTS.dashboard,
    alt: 'Dashboard do NextCore PDV exibindo faturamento bruto, lucro estimado, ticket médio e gráfico diário',
    secondaryImage: SCREENSHOTS.sidebar,
    secondaryAlt: 'Menu lateral de navegação completo do NextCore PDV',
    secondaryCaption: 'Navegação organizada entre Gestão, Vendas, Cadastros e Estoque',
    highlights: [
      'Faturamento bruto, lucro estimado com margem percentual e ticket médio',
      'Aviso automático de status do caixa, saldo atual e itens em alerta de estoque',
      'Acesso rápido para PDV, Produtos, DRE e Histórico em um único painel',
      'Gráfico comparativo diário de faturamento bruto vs lucro estimado',
    ],
  },
  {
    id: 'financeiro',
    tabLabel: 'Financeiro & DRE',
    title: 'Contas a pagar, recebimentos e DRE profissional',
    subtitle:
      'Registre despesas, custos fixos e entradas fora do balcão para saber exatamente o lucro líquido real da empresa no período.',
    image: SCREENSHOTS.dre,
    alt: 'Tela de Gestão Financeira e DRE do NextCore PDV',
    highlights: [
      'Controle de contas pendentes, contas vencidas e despesas já liquidadas',
      'Demonstrativo de Resultados (DRE) com cálculo automático de margem líquida',
      'Organização por categorias financeiras e filtros por status, período e fornecedor',
      'Lançamento separado para despesas/contas e receitas/entradas',
    ],
  },
  {
    id: 'fechamento',
    tabLabel: 'Fechamento',
    title: 'Conferência de gaveta e auditoria de cancelamentos',
    subtitle:
      'No fim do turno, o operador fecha o caixa com os valores calculados automaticamente por forma de pagamento e registro detalhado de itens removidos.',
    image: SCREENSHOTS.closing,
    alt: 'Modal de Fechamento de Caixa do NextCore PDV com totais por pagamento e itens cancelados',
    highlights: [
      'Separação automática entre Dinheiro, Pix, Crédito e Débito',
      'Cálculo do valor esperado na gaveta: Início + Suprimentos − Sangrias',
      'Auditoria completa de itens cancelados com motivo, valor e operador responsável',
      'Campo de observações para registrar ocorrências na passagem de turno',
    ],
  },
  {
    id: 'relatorios',
    tabLabel: 'Relatórios',
    title: 'Histórico completo, CMV e horários de pico',
    subtitle:
      'Descubra qual é o produto campeão de vendas, o dia mais movimentado da semana e o horário de maior fluxo para planejar estoque e equipe.',
    image: SCREENSHOTS.reports,
    alt: 'Relatórios gerenciais do NextCore PDV com produtos mais vendidos e distribuição por horário',
    secondaryImage: SCREENSHOTS.history,
    secondaryAlt: 'Histórico de vendas com filtros rápidos e botões de exportação PDF e CSV',
    secondaryCaption: 'Histórico com reimpressão de comprovante e exportação em PDF e CSV',
    highlights: [
      'Faturamento, custo total (CMV), lucro bruto e quantidade total de itens vendidos',
      'Destaque automático de horário de pico, dia mais movimentado e produto campeão',
      'Distribuição de vendas por faixa de horário de funcionamento',
      'Exportação em PDF e CSV de vendas, fechamentos e movimentações de estoque',
    ],
  },
  {
    id: 'whatsapp',
    tabLabel: 'Bot WhatsApp',
    title: 'Campanhas automáticas nos grupos do WhatsApp',
    subtitle:
      'Conecte o WhatsApp da loja pelo QR Code ou código de 8 dígitos e programe o envio diário de promoções para seus grupos com proteção anti-ban.',
    image: SCREENSHOTS.whatsappQr,
    alt: 'Tela de conexão do Bot WhatsApp automático do NextCore PDV',
    secondaryImage: SCREENSHOTS.whatsappSchedule,
    secondaryAlt: 'Modal de nova programação de envios no WhatsApp com rotação diária',
    secondaryCaption: 'Agendamento flexível com dias da semana, horários e rotação de mensagens',
    highlights: [
      'Conexão direta via QR Code ou código numérico, sem APIs pagas de terceiros',
      'Rotação diária sequencial ou aleatória de mensagens e fotos de ofertas',
      'Intervalo aleatório configurável entre grupos (3 a 10 segundos) para evitar bloqueios',
      'Escolha de múltiplos horários, dias da semana e embaralhamento dos grupos',
    ],
  },
  {
    id: 'rede',
    tabLabel: 'Rede Local',
    title: 'Conecte celulares, tablets e caixas extras no Wi-Fi',
    subtitle:
      'Use o computador principal como servidor local e abra o NextCore PDV em outros dispositivos na mesma rede Wi-Fi apenas apontando a câmera para o QR Code.',
    image: SCREENSHOTS.network,
    alt: 'Configurações de Rede Local com QR Code para conectar dispositivos no Wi-Fi',
    secondaryImage: SCREENSHOTS.login,
    secondaryAlt: 'Tela inicial de login do NextCore PDV para operadores e administradores',
    secondaryCaption: 'Acesso individual por usuário com perfis de operador e administrador',
    highlights: [
      'Sincronia instantânea de vendas, estoque e caixa entre todos os terminais',
      'Sem custo adicional por terminal ou tablet conectado na rede local',
      'Configurações de empresa, impressora térmica, cupons, usuários e vendedores',
      'Controle de acesso com login individual por operador e administrador',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: 'O valor promocional de R$ 49,99 (de R$ 129,90) é mensal ou pagamento único?',
    answer:
      'É pagamento único (licença vitalícia). Na promoção atual, você paga R$ 49,99 em vez de R$ 129,90 uma única vez pelo Mercado Pago — economizando R$ 79,91 logo na compra — e usa o NextCore PDV sem mensalidades recorrentes.',
  },
  {
    question: 'Como funciona a integração com a maquininha no caixa?',
    answer:
      'O pagamento entra integrado diretamente no fluxo da venda: você registra débito, crédito, Pix ou pagamento dividido sem precisar redigitar valores soltos depois. No fechamento do turno, o sistema já entrega os totais separados por forma de pagamento para facilitar a conferência do caixa.',
  },
  {
    question: 'Como funciona a liberação após pagar pelo Mercado Pago?',
    answer:
      'Assim que o Mercado Pago confirma o pagamento (em segundos no Pix ou logo após a aprovação no cartão), a tela de compra libera automaticamente sua chave de licença vitalícia e o link para baixar o instalador do NextCore PDV.',
  },
  {
    question: 'O teste grátis de 15 dias precisa de chave ou cartão?',
    answer:
      'Não. Ao clicar em "Teste grátis 15 dias", você informa apenas seu nome e WhatsApp e já libera o download do programa teste sem chave e sem cartão.',
  },
  {
    question: 'Funciona com leitor de código de barras e impressora térmica?',
    answer:
      'Sim. A frente de caixa aceita leitores de código de barras USB/Bluetooth e possui área própria em Configurações para ajustar impressoras térmicas e emissão de comprovantes.',
  },
  {
    question: 'Posso usar em mais de um caixa ou celular ao mesmo tempo?',
    answer:
      'Sim. O computador principal atua como servidor na sua rede Wi-Fi local. Em Configurações -> Rede Local, o sistema gera um link e um QR Code para conectar caixas secundários, tablets e celulares com sincronia instantânea.',
  },
  {
    question: 'O sistema precisa de internet para vender no balcão?',
    answer:
      'A operação principal do PDV roda localmente no computador da loja e na rede Wi-Fi interna. A internet é necessária apenas para ativação inicial, envio de mensagens pelo Bot WhatsApp e acessos externos.',
  },
  {
    question: 'E se eu perder minha chave ou precisar baixar o instalador novamente?',
    answer:
      'Use a opção "Recuperar licença" na seção de preço ou no rodapé do site informando o mesmo e-mail cadastrado e o número do pedido (ou a própria chave) para acessar o download novamente.',
  },
];

export function formatBrl(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDatePtBr(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export const SUPPORT_WHATSAPP_NUMBER = '5567996749897';
export const SUPPORT_WHATSAPP_DISPLAY = '(67) 99674-9897';

export function buildSupportWhatsAppUrl(message: string): string {
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
