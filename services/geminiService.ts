
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Budget } from "../types";

export const getFinancialAdvice = async (transactions: Transaction[], budgets: Budget[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const summary = transactions.map(t => `${t.date}: ${t.description} - R$${t.amount} (${t.category})`).join('\n');
  const budgetSummary = budgets.map(b => `${b.category}: Limite R$${b.limit}, Gasto R$${b.spent}`).join('\n');

  const prompt = `
    Você é um assistente financeiro especialista. Analise os seguintes dados financeiros de um usuário e forneça 3 conselhos práticos e curtos para melhorar a saúde financeira dele.
    
    Transações Recentes:
    ${summary}
    
    Orçamentos Atuais:
    ${budgetSummary}

    Responda em Português do Brasil, de forma amigável e direta. Use Markdown para formatação.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      }
    });

    return response.text || "Desculpe, não consegui analisar seus dados no momento.";
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return "Erro ao conectar com o assistente financeiro. Tente novamente mais tarde.";
  }
};
