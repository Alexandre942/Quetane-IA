
import React, { useState, useEffect } from 'react';
import { Search, Filter, Archive, MessageSquare, CheckCircle2, Circle, Calendar, Trash2, X, AlertCircle } from 'lucide-react';
import { ChatSession } from '../types';

interface ChatListProps {
  chats: ChatSession[];
  setChats: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  onSelectChat: (chat: ChatSession) => void;
  selectedChatId?: string;
}

const ChatList: React.FC<ChatListProps> = ({ chats, setChats, onSelectChat, selectedChatId }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; chatId: string | null }>({
    isOpen: false,
    chatId: null,
  });

  // Marcar como lido automaticamente quando selecionado
  useEffect(() => {
    if (selectedChatId) {
      setChats(prev => prev.map(c => 
        c.id === selectedChatId ? { ...c, unreadCount: 0 } : c
      ));
    }
  }, [selectedChatId, setChats]);

  const toggleReadStatus = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    setChats(prev => prev.map(c => {
      if (c.id === chatId) {
        return { ...c, unreadCount: c.unreadCount > 0 ? 0 : 1 };
      }
      return c;
    }));
  };

  const openArchiveModal = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    setConfirmModal({ isOpen: true, chatId });
  };

  const handleConfirmArchive = () => {
    if (confirmModal.chatId) {
      setChats(prev => prev.map(c => 
        c.id === confirmModal.chatId ? { ...c, status: 'archived' as const } : c
      ));
      setConfirmModal({ isOpen: false, chatId: null });
    }
  };

  const handleRestoreChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    setChats(prev => prev.map(c => 
      c.id === chatId ? { ...c, status: 'active' as const } : c
    ));
  };

  // Função auxiliar para formatar a data de forma inteligente
  const formatChatDate = (date: Date) => {
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const sortedAndFilteredChats = [...chats]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .filter((chat) => {
      const statusMatch = activeTab === 'active' 
        ? (chat.status === 'active' || chat.status === 'human_needed') 
        : chat.status === 'archived';
      
      const searchMatch = chat.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          chat.phoneNumber.includes(searchQuery);

      return statusMatch && searchMatch;
    });

  return (
    <div className="w-96 border-r border-slate-200 bg-white flex flex-col shrink-0 overflow-hidden relative">
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800">Conversas</h2>
          <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
            <Filter size={20} />
          </button>
        </div>
        
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Pesquisar cliente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('active')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'active' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <MessageSquare size={14} />
            Ativos
          </button>
          <button 
            onClick={() => setActiveTab('archived')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'archived' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Archive size={14} />
            Arquivados
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sortedAndFilteredChats.length > 0 ? (
          sortedAndFilteredChats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={`w-full p-4 flex gap-4 transition-all border-b border-slate-50 text-left relative group ${
                selectedChatId === chat.id ? 'bg-blue-50' : 'hover:bg-slate-50'
              }`}
            >
              <div className="relative shrink-0">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                  chat.status === 'archived' ? 'bg-slate-100 text-slate-400' : 'bg-blue-50 text-blue-600'
                }`}>
                  {chat.customerName.charAt(0)}
                </div>
                {chat.status !== 'archived' && (
                  <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    chat.status === 'active' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h4 className={`text-sm truncate transition-all ${
                    chat.unreadCount > 0 ? 'font-black text-slate-900' : 'font-bold text-slate-800'
                  }`}>
                    {chat.customerName}
                  </h4>
                  <div className="flex flex-col items-end shrink-0">
                    <span className={`text-[10px] whitespace-nowrap ml-2 ${
                      chat.unreadCount > 0 ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
                    }`}>
                      {formatChatDate(chat.timestamp)}
                    </span>
                  </div>
                </div>
                <p className={`text-xs mt-0.5 truncate transition-all ${
                  chat.unreadCount > 0 ? 'text-slate-900 font-semibold' : 'text-slate-500'
                }`}>
                  {chat.lastMessage}
                </p>
                <div className="mt-2 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     {chat.status === 'human_needed' && (
                       <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-bold uppercase tracking-tighter">
                         Intervenção
                       </span>
                     )}
                     {chat.status === 'active' && (
                       <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 font-bold uppercase tracking-tighter">
                         IA Ativa
                       </span>
                     )}
                   </div>
                   
                   <div className="flex items-center gap-1">
                     {chat.unreadCount > 0 && (
                       <span className="bg-blue-600 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center mr-1">
                         {chat.unreadCount}
                       </span>
                     )}
                     
                     <div className="flex opacity-0 group-hover:opacity-100 transition-all">
                       <button 
                          onClick={(e) => toggleReadStatus(e, chat.id)}
                          className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-blue-600"
                          title={chat.unreadCount > 0 ? "Marcar como lida" : "Marcar como não lida"}
                       >
                         {chat.unreadCount > 0 ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                       </button>

                       {chat.status !== 'archived' ? (
                         <button 
                            onClick={(e) => openArchiveModal(e, chat.id)}
                            className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-amber-600"
                            title="Arquivar conversa"
                         >
                           <Archive size={16} />
                         </button>
                       ) : (
                         <button 
                            onClick={(e) => handleRestoreChat(e, chat.id)}
                            className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-green-600"
                            title="Restaurar conversa"
                         >
                           <MessageSquare size={16} />
                         </button>
                       )}
                     </div>
                   </div>
                </div>
              </div>
            </button>
          ))
        ) : (
          <div className="p-8 text-center flex flex-col items-center justify-center gap-3">
            <div className="bg-slate-50 p-4 rounded-full">
              <Search size={24} className="text-slate-300" />
            </div>
            <p className="text-sm font-medium text-slate-400">Nenhuma conversa encontrada</p>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="p-5 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mb-4">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-2">Confirmar Arquivamento</h3>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                Tem certeza que deseja arquivar esta conversa? Ela será movida para a aba de arquivados.
              </p>
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setConfirmModal({ isOpen: false, chatId: null })}
                  className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleConfirmArchive}
                  className="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatList;
