
export interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
  senderName?: string;
}

export interface ScheduledMessage {
  id: string;
  chatId: string;
  content: string;
  scheduledFor: Date;
  expiresAt?: Date;
}

export interface ChatSession {
  id: string;
  customerName: string;
  phoneNumber: string;
  lastMessage: string;
  timestamp: Date;
  status: 'active' | 'archived' | 'human_needed';
  messages: Message[];
  unreadCount: number;
}

export interface BusinessConfig {
  name: string;
  services: string;
  prices: string;
  hours: string;
  systemInstruction: string;
  automationEnabled: boolean;
  temperature: number;
  topP: number;
  topK: number;
}

export type ViewType = 'dashboard' | 'chats' | 'settings';
