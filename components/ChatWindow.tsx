
import React, { useState, useRef, useEffect } from 'react';
import { Send, BotOff, ShieldCheck, UserCheck, Smartphone, Sparkles, X, Share2, Check, RefreshCw, Cpu, CalendarClock, Clock, Trash2, CalendarCheck, User, History, Hourglass } from 'lucide-react';
import { ChatSession, BusinessConfig, ScheduledMessage } from '../types';
import { getQuickReplies } from '../services/geminiService';

interface ChatWindowProps {
  chat: ChatSession;
  config: BusinessConfig;
  isTyping: boolean;
  scheduledMessages: ScheduledMessage[];
  onUpdateStatus: (status: ChatSession['status']) => void;
  onSendMessage: (content: string) => void;
  onScheduleMessage: (content: string, date: Date, expiresAt?: Date) => void;
  onCancelScheduled: (id: string) => void;
  onSimulateIncoming: (content: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  chat, 
  config, 
  isTyping, 
  scheduledMessages,
  onUpdateStatus, 
  onSendMessage, 
  onScheduleMessage,
  onCancelScheduled,
  onSimulateIncoming 
}) => {
  const [inputValue, setInputValue] = useState('');
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  
  const [isFocusMode, setIsFocusMode] = useState(() => localStorage.getItem('quetane_pref_focus_mode') === 'true');
  const [contextSize, setContextSize] = useState<5 | 15>(() => (localStorage.getItem('quetane_pref_context_size') === '15' ? 15 : 5));

  const [showQuickReplyPanel, setShowQuickReplyPanel] = useState(false);
  const [showSchedulePanel, setShowSchedulePanel] = useState(false);
  const [scheduleDateTime, setScheduleDateTime] = useState('');
  const [expireDateTime, setExpireDateTime] = useState('');
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied'>('idle');
  const [isRefreshingReplies, setIsRefreshingReplies] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastMsgId = chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].id : 'init';

  useEffect(() => {
    localStorage.setItem('quetane_pref_focus_mode', String(isFocusMode));
    localStorage.setItem('quetane_pref_context_size', String(contextSize));
  }, [isFocusMode, contextSize]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: isFocusMode ? 'auto' : 'smooth'
      });
    }
  }, [chat.messages, isTyping, isFocusMode, scheduledMessages]);

  useEffect(() => {
    const fetchReplies = async () => {
      setIsRefreshingReplies(true);
      try {
        const replies = await getQuickReplies(config, chat.messages, contextSize);
        setQuickReplies(replies);
      } catch (err) {
        console.error(err);
      } finally {
        setIsRefreshingReplies(false);
      }
    };
    
    if (showQuickReplyPanel) {
      fetchReplies();
    }
  }, [lastMsgId, config, contextSize, showQuickReplyPanel]);

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible]);

  const toggleIntervention = () => {
    onUpdateStatus(chat.status === 'human_needed' ? 'active' : 'human_needed');
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;
    onSendMessage(inputValue);
    setInputValue('');
    setShowQuickReplyPanel(false);
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !scheduleDateTime) return;
    
    const sendDate = new Date(scheduleDateTime);
    const expireDate = expireDateTime ? new Date(expireDateTime) : undefined;

    if (sendDate <= new Date()) {
      alert("A data de agendamento deve ser no futuro.");
      return;
    }

    if (expireDate && expireDate <= sendDate) {
      alert("A data de expiração deve ser posterior à data de envio.");
      return;
    }

    onScheduleMessage(inputValue, sendDate, expireDate);
    
    const day = sendDate.getDate().toString().padStart(2, '0');
    const month = (sendDate.getMonth() + 1).toString().padStart(2, '0');
    const hours = sendDate.getHours().toString().padStart(2, '0');
    const minutes = sendDate.getMinutes().toString().padStart(2, '0');
    
    setToast({
      message: `Agendado para ${day}/${month} às ${hours}:${minutes}${expireDate ? ' (com expiração)' : ''}`,
      visible: true
    });

    setInputValue('');
    setShowSchedulePanel(false);
    setScheduleDateTime('');
    setExpireDateTime('');
  };

  const handleQuickReplyClick = (reply: string) => {
    onSendMessage(reply);
    setShowQuickReplyPanel(false);
  };

  const toggleContextSize = () => {
    setContextSize(prev => prev === 5 ? 15 : 5);
  };

  const handleShare = async () => {
    const chatContent = chat.messages
      .map(m => `[${m.timestamp.toLocaleTimeString()}] ${m.sender === 'ai' ? 'Quetane IA' : chat.customerName}: ${m.content}`)
      .join('\n');
    
    const shareText = `Histórico de Atendimento - ${chat.customerName}\n\n${chatContent}`;
    if (navigator.share) {
      try { await navigator.share({ title: `Atendimento: ${chat.customerName}`, text: shareText }); } catch (err) {}
    } else {
      await navigator.clipboard.writeText(shareText);
      setShareStatus('copied');
      setTimeout(() => setShareStatus('idle'), 2000);
    }
  };

  return (
    <div className={`flex flex-col overflow-hidden transition-all duration-500 ${
      isFocusMode ? 'fixed inset-0 z-[100] bg-white animate-in fade-in zoom-in-95' : 'flex-1 bg-[#f0f2f5] relative'
    }`}>
      {!isFocusMode && (
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
      )}

      {toast.visible && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-[60] animate-in slide-in-from-bottom-4 fade-in duration-500">
          <div className="bg-slate-900/95 backdrop-blur-md text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-3">
            <div className="bg-emerald-500 p-1.5 rounded-full">
              <CalendarCheck size={16} className="text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">{toast.message}</span>
            <button onClick={() => setToast(prev => ({ ...prev, visible: false }))} className="ml-2 text-slate-400 hover:text-white"><X size={16} /></button>
          </div>
        </div>
      )}

      <header className={`shrink-0 z-20 transition-all border-b border-slate-200 flex items-center justify-between ${
        isFocusMode ? 'h-16 px-8 bg-slate-50' : 'h-20 px-6 bg-white shadow-sm'
      }`}>
        <div className="flex items-center gap-4">
          {!isFocusMode && (
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-lg border border-slate-100">
                {chat.customerName.charAt(0)}
              </div>
              <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${chat.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`} />
            </div>
          )}
          <div>
            <h3 className={`font-bold text-slate-800 flex items-center gap-2 ${isFocusMode ? 'text-lg' : ''}`}>
              {chat.customerName}
              {chat.status === 'active' && !isFocusMode && <ShieldCheck size={16} className="text-blue-500" />}
              {isFocusMode && <span className="text-xs font-medium text-slate-400 ml-2 px-2 py-0.5 bg-slate-200 rounded uppercase tracking-widest">Modo Foco</span>}
            </h3>
            {!isFocusMode && (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <span className="font-medium">{chat.phoneNumber}</span>
                <span className="text-slate-300 mx-1">•</span>
                <span className={chat.status === 'human_needed' ? 'text-red-500 font-bold' : 'text-green-600 font-medium'}>
                  {chat.status === 'human_needed' ? 'Intervenção' : 'IA Ativa'}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isFocusMode && (
            <button 
              onClick={() => onSimulateIncoming("Gostaria de agendar uma consultoria para amanhã.")} 
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold transition-all border border-slate-200"
            >
              <User size={14} />
              Simular Cliente
            </button>
          )}
          <div className="flex items-center gap-1">
            <button onClick={handleShare} className={`p-2 rounded-xl transition-all ${shareStatus === 'copied' ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'}`}>
              {shareStatus === 'copied' ? <Check size={20} /> : <Share2 size={20} />}
            </button>
            <button onClick={() => setIsFocusMode(!isFocusMode)} className={`p-2 rounded-xl transition-all ${isFocusMode ? 'bg-blue-100 text-blue-600 px-4' : 'text-slate-400 hover:text-blue-600'}`}>
              {isFocusMode ? <><X size={20} /><span className="text-sm font-bold ml-2">Sair</span></> : <Share2 size={20} className="rotate-45" />}
            </button>
            <button onClick={toggleIntervention} className={`p-2 rounded-xl border border-slate-200 ${chat.status === 'human_needed' ? 'bg-red-50 text-red-600 border-red-100' : 'text-slate-400'}`}>
               {chat.status === 'human_needed' ? <BotOff size={20} /> : <UserCheck size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`shrink-0 overflow-hidden transition-all duration-500 bg-blue-600 text-white z-30 shadow-md ${isTyping ? 'h-9 opacity-100' : 'h-0 opacity-0'}`}>
        <div className="flex items-center justify-center h-full gap-3">
          <Cpu size={14} className="animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">IA Quetane processando...</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto relative z-10 p-4 md:p-8 space-y-4">
        <div className={`mx-auto flex flex-col space-y-4 py-8 ${isFocusMode ? 'max-w-3xl px-6' : 'w-full'}`}>
          {chat.messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'ai' ? 'justify-start' : 'justify-end'} animate-in fade-in duration-200`}>
              <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-sm relative ${msg.sender === 'ai' ? 'bg-white text-slate-800 rounded-tl-none border border-slate-100' : 'bg-[#d9fdd3] text-slate-800 rounded-tr-none border border-[#d1eccb]'}`}>
                {msg.sender === 'ai' && !isFocusMode && <div className="text-[9px] font-black text-blue-600 mb-1 uppercase tracking-widest">Atendente Virtual</div>}
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                <div className="text-[9px] opacity-40 text-right mt-1 font-medium">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          ))}

          {scheduledMessages.length > 0 && (
            <div className="space-y-3 mt-12 pt-8 border-t border-slate-200/60">
              <div className="flex items-center gap-2 text-slate-400 mb-4 px-2">
                <CalendarClock size={14} />
                <span className="text-[10px] font-black uppercase tracking-[0.15em]">Próximos Envios Agendados</span>
              </div>
              {scheduledMessages.map((sMsg) => (
                <div key={sMsg.id} className="flex justify-end opacity-70 hover:opacity-100 transition-opacity">
                  <div className="max-w-[75%] bg-slate-100 border border-slate-200/80 rounded-2xl rounded-tr-none p-4 shadow-sm">
                    <p className="text-sm text-slate-600 italic leading-relaxed">{sMsg.content}</p>
                    <div className="flex flex-wrap items-center justify-between mt-3 gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50/50 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight border border-blue-100">
                          <Clock size={11} />
                          {sMsg.scheduledFor.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {sMsg.expiresAt && (
                          <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50/50 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight border border-amber-100">
                            <Hourglass size={11} />
                            Expira: {sMsg.expiresAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={() => onCancelScheduled(sMsg.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`z-20 border-t border-slate-200 bg-white p-4 ${isFocusMode ? 'pb-12 pt-6 px-8' : ''}`}>
        <div className={`mx-auto ${isFocusMode ? 'max-w-3xl' : 'max-w-5xl'}`}>
          
          {(showQuickReplyPanel || showSchedulePanel) && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-full max-w-lg mb-4 animate-in slide-in-from-bottom-2 fade-in">
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 mx-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
                {showQuickReplyPanel ? (
                  <>
                    <div className="flex items-center justify-between mb-3 pl-2">
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} className="text-blue-500" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Respostas Rápidas (Contexto: {contextSize})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          type="button"
                          onClick={toggleContextSize}
                          className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[10px] font-bold transition-all border border-slate-200"
                        >
                          <History size={12} />
                          {contextSize} msgs
                        </button>
                        <button onClick={() => setShowQuickReplyPanel(false)} className="p-1 hover:bg-slate-100 rounded-full"><X size={16} /></button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {isRefreshingReplies ? (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-3">
                          <RefreshCw size={24} className="animate-spin text-blue-400" />
                          <p className="text-xs font-bold uppercase tracking-widest">Analisando histórico...</p>
                        </div>
                      ) : (
                        quickReplies.map((r, i) => (
                          <button key={i} onClick={() => handleQuickReplyClick(r)} className="w-full text-left p-3.5 bg-slate-50 hover:bg-blue-50 text-sm font-medium rounded-xl transition-all border border-transparent hover:border-blue-100">{r}</button>
                        ))
                      )}
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleSchedule} className="space-y-4 pl-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CalendarClock size={16} className="text-blue-500" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Agendar Mensagem</span>
                      </div>
                      <button type="button" onClick={() => setShowSchedulePanel(false)} className="p-1 hover:bg-slate-100 rounded-full"><X size={16} /></button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Data de Envio</label>
                        <input 
                          type="datetime-local" 
                          required
                          value={scheduleDateTime}
                          onChange={(e) => setScheduleDateTime(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wider flex items-center gap-1 text-amber-600">
                          <Hourglass size={10} />
                          Expiração (Opcional)
                        </label>
                        <input 
                          type="datetime-local" 
                          value={expireDateTime}
                          onChange={(e) => setExpireDateTime(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                    <button type="submit" className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95">Confirmar Agendamento</button>
                  </form>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSend} className="flex gap-2">
            <div className="flex gap-1">
              <button 
                type="button" 
                onClick={() => { setShowQuickReplyPanel(!showQuickReplyPanel); setShowSchedulePanel(false); }} 
                className={`p-4 rounded-2xl border transition-all ${showQuickReplyPanel ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'}`}
              >
                <RefreshCw size={20} className={showQuickReplyPanel ? '' : 'text-slate-400'} />
              </button>
              <button 
                type="button" 
                onClick={toggleContextSize}
                className="hidden md:flex flex-col items-center justify-center px-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-white hover:border-blue-100 transition-all"
              >
                <History size={14} />
                <span className="text-[8px] font-black mt-0.5">{contextSize}</span>
              </button>
            </div>
            
            <button type="button" onClick={() => { setShowSchedulePanel(!showSchedulePanel); setShowQuickReplyPanel(false); }} className={`p-4 rounded-2xl border transition-all ${showSchedulePanel ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'}`}>
              <CalendarClock size={20} />
            </button>
            <input 
              type="text" 
              value={inputValue} 
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Digite sua resposta..." 
              className="flex-1 bg-slate-100 border-none rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium"
            />
            <button type="submit" disabled={!inputValue.trim()} className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg disabled:opacity-50 hover:bg-blue-700 active:scale-95 transition-all">
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
