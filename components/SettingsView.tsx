
import React, { useState } from 'react';
import { Save, Shield, Database, Smartphone, Sliders, HelpCircle, CheckCircle, DollarSign } from 'lucide-react';
import { BusinessConfig } from '../types';

interface SettingsViewProps {
  config: BusinessConfig;
  setConfig: (config: BusinessConfig) => void;
}

const Tooltip = ({ text }: { text: string }) => (
  <div className="group relative inline-block ml-1 align-middle">
    <HelpCircle size={14} className="text-slate-400 cursor-help hover:text-blue-500 transition-colors" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-[10px] rounded-lg shadow-xl z-50 pointer-events-none">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-800"></div>
    </div>
  </div>
);

const SettingsView: React.FC<SettingsViewProps> = ({ config, setConfig }) => {
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (field: keyof BusinessConfig, value: any) => {
    setConfig({ ...config, [field]: value });
  };

  const handleSave = () => {
    // Persistência robusta no localStorage
    try {
      localStorage.setItem('quetane_business_config', JSON.stringify(config));
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error("Erro ao salvar configurações no localStorage:", error);
      alert("Erro ao salvar localmente. Verifique as permissões do navegador.");
    }
  };

  return (
    <div className="p-8 max-w-4xl animate-in slide-in-from-bottom-4 duration-500 pb-20 overflow-y-auto h-full">
      <header className="mb-8 flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Parâmetros do Sistema</h2>
          <p className="text-slate-500 text-sm">Controle de comportamento e base de conhecimento da Quetane IA.</p>
        </div>
        {isSaved && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl border border-emerald-100 animate-in fade-in slide-in-from-top-2">
            <CheckCircle size={16} />
            <span className="text-xs font-bold">Configurações Salvas com Sucesso</span>
          </div>
        )}
      </header>

      <div className="space-y-8">
        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
             <Shield className="text-blue-600" size={24} />
             <h3 className="text-lg font-bold text-slate-800">Protocolo de Resposta (System)</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Instrução Mestre</label>
              <textarea
                value={config.systemInstruction}
                onChange={(e) => handleChange('systemInstruction', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm h-40 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono leading-relaxed"
                placeholder="Ex: Você é um assistente profissional..."
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-100/50">
              <div>
                <h4 className="font-bold text-blue-900 text-sm">Automação de Atendimento</h4>
                <p className="text-xs text-blue-700">A IA processará e responderá mensagens recebidas 24/7.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={config.automationEnabled}
                  onChange={(e) => handleChange('automationEnabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
             <Sliders className="text-blue-600" size={24} />
             <h3 className="text-lg font-bold text-slate-800">Ajustes Técnicos (Gemini API)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">Temperatura</label>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{config.temperature}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.1"
                value={config.temperature}
                onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">Top P</label>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{config.topP}</span>
              </div>
              <input
                type="range" min="0" max="1" step="0.05"
                value={config.topP}
                onChange={(e) => handleChange('topP', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 block">Top K</label>
              <input
                type="number" min="1" max="100"
                value={config.topK}
                onChange={(e) => handleChange('topK', parseInt(e.target.value) || 1)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all font-bold text-slate-700"
              />
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
             <Database className="text-purple-600" size={24} />
             <h3 className="text-lg font-bold text-slate-800">Base de Dados da Empresa</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Entidade Legal</label>
              <input type="text" value={config.name} onChange={(e) => handleChange('name', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Disponibilidade Humana</label>
              <input type="text" value={config.hours} onChange={(e) => handleChange('hours', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Portfólio de Serviços</label>
              <textarea value={config.services} onChange={(e) => handleChange('services', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm h-24 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1">
                <DollarSign size={14} />
                Preçário e Taxas
              </label>
              <textarea 
                value={config.prices} 
                onChange={(e) => handleChange('prices', e.target.value)}
                placeholder="Liste os valores e taxas dos serviços..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm h-24 focus:ring-2 focus:ring-blue-500 outline-none" 
              />
            </div>
          </div>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
           <div className="flex items-center gap-3 mb-6">
             <Smartphone className="text-green-600" size={24} />
             <h3 className="text-lg font-bold text-slate-800">Status da Conexão</h3>
          </div>
          <div className="p-6 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-full shadow-sm text-green-500">
                <Smartphone size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">+258 87 864 4929</h4>
                <p className="text-xs text-slate-500 font-medium">Conectado via Meta Business Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest">
              Online
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4 pb-12">
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-10 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/30 active:scale-95"
          >
            <Save size={20} />
            Aplicar Configurações
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
