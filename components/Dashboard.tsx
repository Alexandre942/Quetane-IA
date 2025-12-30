
import React, { useState, useEffect } from 'react';
import { Users, MessageCircle, Clock, Zap, ExternalLink, RefreshCw, PhoneCall, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';
import { ChatSession } from '../types';

interface DashboardProps {
  chats: ChatSession[];
  onSelectCustomer?: (chat: ChatSession) => void;
}

const data = [
  { name: 'Seg', msg: 400 },
  { name: 'Ter', msg: 350 },
  { name: 'Qua', msg: 680 },
  { name: 'Qui', msg: 920 },
  { name: 'Sex', msg: 550 },
  { name: 'Sab', msg: 240 },
  { name: 'Dom', msg: 180 },
];

const StatCard = ({ icon: Icon, label, value, trend, color }: { icon: any, label: string, value: string, trend: string, color: string }) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-4">
    <div className="flex items-center justify-between">
      <div className={`${color} p-3 rounded-2xl text-white shadow-lg shadow-current/10`}>
        <Icon size={24} />
      </div>
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
        trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'
      }`}>
        {trend.startsWith('+') ? <ArrowUpRight size={12} /> : null}
        {trend}
      </span>
    </div>
    <div>
      <p className="text-slate-500 text-sm font-medium">{label}</p>
      <h4 className="text-2xl font-black text-slate-900 mt-1">{value}</h4>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ chats, onSelectCustomer }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-500 pb-16 h-full overflow-y-auto bg-slate-50/50">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Painel de Controle</h2>
          <p className="text-slate-500 font-medium">Gerenciamento Quetane IA - 878644929</p>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-bold text-slate-700">Sistema Online</span>
          <span className="text-slate-300">|</span>
          <span className="text-sm font-mono text-slate-500">{currentTime.toLocaleTimeString()}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={MessageCircle} label="Total de Mensagens" value="3.1k" trend="+12.4%" color="bg-blue-600" />
        <StatCard icon={Users} label="Clientes Únicos" value={chats.length.toString()} trend="+8.2%" color="bg-indigo-600" />
        <StatCard icon={TrendingUp} label="Taxa de Conversão" value="24.5%" trend="+2.1%" color="bg-emerald-600" />
        <StatCard icon={Zap} label="Automação Ativa" value="99.2%" trend="Otimizado" color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-black text-slate-800">Volume Transacional</h3>
              <p className="text-xs text-slate-400">Interações processadas via WhatsApp Gateway</p>
            </div>
            <select className="bg-slate-50 border-none rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500 outline-none">
              <option>Últimos 7 dias</option>
              <option>Últimos 30 dias</option>
            </select>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMsg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="msg" 
                  stroke="#2563eb" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorMsg)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-slate-800">Alertas de Intervenção</h3>
            <button className="text-blue-600 hover:text-blue-700 transition-colors">
              <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} onClick={handleRefresh} />
            </button>
          </div>
          
          <div className="space-y-4">
            {chats.filter(c => c.status === 'human_needed').length > 0 ? (
              chats.filter(c => c.status === 'human_needed').map(chat => (
                <div key={chat.id} className="p-4 bg-red-50 rounded-2xl border border-red-100 group hover:bg-red-100 transition-all cursor-pointer" onClick={() => onSelectCustomer?.(chat)}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-red-900 text-sm">{chat.customerName}</h4>
                    <span className="text-[10px] bg-red-200 text-red-700 px-2 py-0.5 rounded-full font-black uppercase">Urgente</span>
                  </div>
                  <p className="text-xs text-red-700/70 line-clamp-1 mb-3">{chat.lastMessage}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-red-900/40 font-bold uppercase">{chat.phoneNumber}</span>
                    <div className="flex items-center gap-1 text-red-600 font-bold text-[10px] uppercase">
                      <span>Atender agora</span>
                      <ArrowUpRight size={10} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="bg-green-50 p-4 rounded-full mb-4">
                  <Zap size={32} className="text-green-500" />
                </div>
                <p className="text-slate-400 text-sm font-medium">Tudo sob controle.<br/>A IA está gerenciando todas as conversas.</p>
              </div>
            )}
          </div>
          
          <button className="w-full mt-6 py-3.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
            Ver Todas as Notificações
            <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
