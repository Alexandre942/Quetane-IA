
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';
import SettingsView from './components/SettingsView';
import { ViewType, ChatSession, BusinessConfig, Message, ScheduledMessage } from './types';
import { DEFAULT_CONFIG, MOCK_CHATS } from './constants';
import { getAIResponse } from './services/geminiService';
import { MessageSquare } from 'lucide-react';

const getInitialConfig = (): BusinessConfig => {
  const saved = localStorage.getItem('quetane_business_config');
  if (saved) {
    try { return JSON.parse(saved); } catch (e) { console.error(e); }
  }
  return DEFAULT_CONFIG;
};

const getInitialScheduledMessages = (): ScheduledMessage[] => {
  const saved = localStorage.getItem('quetane_scheduled_messages');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((m: any) => ({
        ...m,
        scheduledFor: new Date(m.scheduledFor),
        expiresAt: m.expiresAt ? new Date(m.expiresAt) : undefined
      }));
    } catch (e) {
      console.error("Error loading scheduled messages:", e);
    }
  }
  return [];
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [chats, setChats] = useState<ChatSession[]>(MOCK_CHATS);
  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>(getInitialScheduledMessages);
  const [selectedChatId, setSelectedChatId] = useState<string | undefined>();
  const [businessConfig, setBusinessConfig] = useState<BusinessConfig>(getInitialConfig());
  const [typingChats, setTypingChats] = useState<Record<string, boolean>>({});

  useEffect(() => {
    localStorage.setItem('quetane_scheduled_messages', JSON.stringify(scheduledMessages));
  }, [scheduledMessages]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setScheduledMessages(prev => {
        // Primeiro, filtramos mensagens que já expiraram (antes mesmo de tentarmos enviar)
        const activeMessages = prev.filter(m => !m.expiresAt || m.expiresAt > now);
        
        const due = activeMessages.filter(m => m.scheduledFor <= now);
        if (due.length === 0 && activeMessages.length === prev.length) return prev;

        const remaining = activeMessages.filter(m => m.scheduledFor > now);
        
        due.forEach(m => {
          handleAddMessage(m.chatId, m.content, 'ai');
        });

        return remaining;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [chats, businessConfig]);

  const triggerNotification = useCallback((chatId: string, customerName: string, content: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(`Mensagem de ${customerName}`, { body: content });
      notification.onclick = () => {
        window.focus();
        setSelectedChatId(chatId);
        setCurrentView('chats');
        notification.close();
      };
    }
  }, []);

  const handleUpdateChatStatus = (chatId: string, status: ChatSession['status']) => {
    setChats(prev => prev.map(chat => chat.id === chatId ? { ...chat, status } : chat));
  };

  const handleScheduleMessage = (chatId: string, content: string, date: Date, expiresAt?: Date) => {
    const newScheduled: ScheduledMessage = {
      id: Math.random().toString(36).substr(2, 9),
      chatId,
      content,
      scheduledFor: date,
      expiresAt: expiresAt
    };
    setScheduledMessages(prev => [...prev, newScheduled]);
  };

  const handleCancelScheduled = (id: string) => {
    setScheduledMessages(prev => prev.filter(m => m.id !== id));
  };

  const handleAddMessage = async (chatId: string, content: string, sender: 'user' | 'ai') => {
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      sender,
      content,
      timestamp: new Date()
    };

    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        return {
          ...chat,
          messages: [...chat.messages, newMessage],
          lastMessage: content,
          timestamp: new Date(),
          unreadCount: sender === 'user' && selectedChatId !== chatId ? chat.unreadCount + 1 : chat.unreadCount
        };
      }
      return chat;
    }));

    if (sender === 'user' && (selectedChatId !== chatId || document.hidden)) {
      const chat = chats.find(c => c.id === chatId);
      triggerNotification(chatId, chat?.customerName || 'Cliente', content);
    }

    if (sender === 'user' && businessConfig.automationEnabled) {
      const currentChat = chats.find(c => c.id === chatId);
      if (currentChat && (currentChat.status === 'active' || currentChat.status === 'human_needed')) {
        setTypingChats(prev => ({ ...prev, [chatId]: true }));
        try {
          const aiResponse = await getAIResponse(content, businessConfig, [...currentChat.messages, newMessage]);
          const aiMsg: Message = {
            id: Math.random().toString(36).substr(2, 9),
            sender: 'ai',
            content: aiResponse,
            timestamp: new Date()
          };
          setChats(prev => prev.map(c => c.id === chatId ? { ...c, messages: [...c.messages, aiMsg], lastMessage: aiResponse, timestamp: new Date() } : c));
        } finally {
          setTypingChats(prev => ({ ...prev, [chatId]: false }));
        }
      }
    }
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-inter">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      <main className="flex-1 overflow-hidden">
        {currentView === 'dashboard' && <Dashboard chats={chats} onSelectCustomer={(c) => { setSelectedChatId(c.id); setCurrentView('chats'); }} />}
        {currentView === 'chats' && (
          <div className="flex h-full overflow-hidden">
            <ChatList chats={chats} setChats={setChats} onSelectChat={(c) => setSelectedChatId(c.id)} selectedChatId={selectedChatId} />
            {selectedChat ? (
              <ChatWindow 
                chat={selectedChat}
                config={businessConfig}
                isTyping={typingChats[selectedChat.id] || false}
                scheduledMessages={scheduledMessages.filter(m => m.chatId === selectedChat.id)}
                onUpdateStatus={(s) => handleUpdateChatStatus(selectedChat.id, s)}
                onSendMessage={(c) => handleAddMessage(selectedChat.id, c, 'ai')}
                onScheduleMessage={(c, d, e) => handleScheduleMessage(selectedChat.id, c, d, e)}
                onCancelScheduled={handleCancelScheduled}
                onSimulateIncoming={(c) => handleAddMessage(selectedChat.id, c, 'user')}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5] text-slate-400">
                <div className="p-8 bg-white rounded-full shadow-sm border border-slate-100 mb-4">
                  <MessageSquare size={64} className="text-blue-50 opacity-50" />
                </div>
                <h3 className="text-xl font-bold text-slate-500">Selecione uma conversa</h3>
              </div>
            )}
          </div>
        )}
        {currentView === 'settings' && <SettingsView config={businessConfig} setConfig={setBusinessConfig} />}
      </main>
    </div>
  );
};

export default App;
