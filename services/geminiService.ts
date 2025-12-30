
import { GoogleGenAI, Type } from "@google/genai";
import { BusinessConfig, Message } from "../types";

export const getAIResponse = async (
  prompt: string, 
  config: BusinessConfig, 
  history: Message[]
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const conversationHistory = history.map(m => ({
    role: m.sender === 'ai' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const contents = [
    ...conversationHistory,
    { role: 'user', parts: [{ text: prompt }] }
  ];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: `${config.systemInstruction}\n\nINFORMAÇÕES ADICIONAIS:\nEmpresa: ${config.name}\nServiços: ${config.services}\nPreços: ${config.prices}\nHorários: ${config.hours}`,
        temperature: config.temperature,
        topP: config.topP,
        topK: config.topK,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "Desculpe, tive um problema ao processar sua solicitação.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Lamento, o serviço está temporariamente instável.";
  }
};

export const getQuickReplies = async (
  config: BusinessConfig,
  history: Message[],
  limit: number = 5
): Promise<string[]> => {
  if (history.length === 0) return ["Olá! Como posso ajudar?", "Quais os planos disponíveis?", "Quero falar com um consultor."];
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Usa o limite dinâmico para capturar mais ou menos contexto conforme solicitado pela UI
  const conversationHistory = history.slice(-limit).map(m => ({
    role: m.sender === 'ai' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: conversationHistory,
      config: {
        systemInstruction: `Você é um assistente da Quetane Investments. Com base no histórico de conversa (você recebeu as últimas ${limit} mensagens), sugira 3 respostas rápidas curtas e profissionais que o consultor humano poderia enviar a seguir para o cliente. 
        As sugestões devem ser:
        1. Contextuais ao assunto discutido.
        2. Profissionais e sofisticadas.
        3. Máximo de 50 caracteres por resposta.
        Retorne apenas um array JSON de strings.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        temperature: 0.7,
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Quick Replies Error:", error);
    return ["Entendido, algo mais?", "Como posso ajudar?", "Vou verificar para você."];
  }
};
