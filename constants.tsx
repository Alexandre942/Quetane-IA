
import { BusinessConfig } from './types';

export const DEFAULT_CONFIG: BusinessConfig = {
  name: "Quetane Investments",
  services: "Consultoria Financeira Avançada, Gestão de Portfólio, Planejamento de Aposentadoria, Investimentos Imobiliários Internacionais e Gestão de Ativos Digitais.",
  prices: "Os valores variam conforme o perfil do investidor e o montante sob gestão. Consultoria inicial gratuita para novos clientes qualificados.",
  hours: "Disponível 24/7 via Assistente IA. Atendimento humano: Segunda a Sexta, das 08:00 às 18:00 (Maputo/GMT+2).",
  systemInstruction: `Você é o Quetane IA, o assistente virtual de elite da Quetane Investments.
Sua missão é fornecer informações precisas, profissionais e úteis sobre investimentos e serviços financeiros.
O número oficial de suporte e contato da empresa é o +258 87 864 4929.
Sempre mantenha um tom educado, sofisticado e prestativo.
Se o cliente perguntar sobre investimentos específicos, peça para agendar uma consulta com nossos especialistas.
Caso não saiba uma resposta técnica, informe que um consultor entrará em contato em breve.
Lembre-se: Quetane Investments preza pela segurança e rentabilidade do cliente.`,
  automationEnabled: true,
  temperature: 0.7,
  topP: 0.95,
  topK: 40
};

export const MOCK_CHATS = [
  {
    id: '1',
    customerName: 'Ricardo Santos',
    phoneNumber: '+258 84 123 4567',
    lastMessage: 'Quais são as taxas para investimento imobiliário?',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    status: 'active' as const,
    unreadCount: 2,
    messages: [
      { id: 'm1', sender: 'user', content: 'Bom dia!', timestamp: new Date(Date.now() - 1000 * 60 * 20) },
      { id: 'm2', sender: 'ai', content: 'Bom dia! Eu sou o Quetane IA da Quetane Investments. Como posso ajudar você hoje?', timestamp: new Date(Date.now() - 1000 * 60 * 19) },
      { id: 'm3', sender: 'user', content: 'Quais são as taxas para investimento imobiliário?', timestamp: new Date(Date.now() - 1000 * 60 * 15) },
    ]
  },
  {
    id: '2',
    customerName: 'Ana Maria',
    phoneNumber: '+258 82 987 6543',
    lastMessage: 'Preciso falar com um consultor urgente.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    status: 'human_needed' as const,
    unreadCount: 0,
    messages: [
      { id: 'm4', sender: 'user', content: 'Preciso falar com um consultor urgente.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) }
    ]
  },
  {
    id: '3',
    customerName: 'João Ferreira',
    phoneNumber: '+258 87 654 3210',
    lastMessage: 'Obrigado pelas informações, até logo.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    status: 'archived' as const,
    unreadCount: 0,
    messages: [
      { id: 'm5', sender: 'user', content: 'Obrigado pelas informações, até logo.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24) },
    ]
  }
];
