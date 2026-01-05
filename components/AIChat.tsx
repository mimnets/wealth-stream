
import React, { useState, useRef, useEffect } from 'react';
import { FinanceState, Transaction, TransactionType } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  state: FinanceState;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
}

const AIChat: React.FC<Props> = ({ state, onAddTransaction }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I am WealthStream AI. I can help you track expenses for specific family members. Try saying: "Record $100 for my kids education" or "I spent $50 on medicine for my parents."' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const model = 'gemini-3-flash-preview';

      const systemPrompt = `
        You are WealthStream AI, a specialist in family financial management.
        The user wants to track spending per individual family member.
        
        FAMILIY MEMBERS: ${state.members.map(m => m.name).join(', ')}.
        CATEGORIES: ${state.categories.map(c => c.name).join(', ')}.
        
        TASK:
        1. Identify WHO the expense is for from the user's input.
        2. Identify WHAT the category is.
        3. Identify the AMOUNT.
        
        Example: "Record $40 for son's medical" -> Category: Medical, Member: Kids.
        
        RESPONSE FORMAT: JSON only.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: userMsg,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: { type: Type.STRING },
              transaction: {
                type: Type.OBJECT,
                properties: {
                  amount: { type: Type.NUMBER },
                  type: { type: Type.STRING, enum: ['INCOME', 'EXPENSE'] },
                  categoryName: { type: Type.STRING },
                  memberName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  accountId: { type: Type.STRING }
                },
                required: ['amount', 'type', 'categoryName', 'memberName', 'description']
              }
            },
            required: ['explanation']
          }
        }
      });

      const data = JSON.parse(response.text?.trim() || "{}");
      
      if (data.transaction) {
        const matchedCategory = state.categories.find(c => c.name.toLowerCase() === data.transaction.categoryName.toLowerCase()) || state.categories[0];
        const matchedMember = state.members.find(m => m.name.toLowerCase().includes(data.transaction.memberName.toLowerCase())) || state.members[0];
        
        onAddTransaction({
          amount: data.transaction.amount,
          type: data.transaction.type as TransactionType,
          categoryId: matchedCategory.id,
          memberId: matchedMember.id,
          description: data.transaction.description,
          accountId: state.accounts[0]?.id || '1',
          date: new Date().toISOString()
        });
        setMessages(prev => [...prev, { role: 'assistant', content: data.explanation || "Recorded!" }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.explanation || "Tell me more about the transaction." }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error communicating with AI. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
      <div className="bg-indigo-600 p-6 flex items-center gap-3">
        <div className="p-2 bg-white/20 rounded-xl text-white">
          <Bot size={24} />
        </div>
        <div>
          <h3 className="text-white font-bold">WealthStream AI</h3>
          <p className="text-indigo-100 text-xs">Family Wealth Specialist</p>
        </div>
        <div className="ml-auto flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold text-white uppercase tracking-widest">
          <Sparkles size={12} />
          Gemini Powered
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm ${
                m.role === 'assistant' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-100 text-gray-600'
              }`}>
                {m.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                m.role === 'assistant' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white border border-gray-100 text-gray-800'
              }`}>
                {m.content}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 items-center text-indigo-400">
              <Loader2 className="animate-spin" size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">AI Analysis...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="e.g. Spent $50 for my son's meds..."
            className="w-full pl-6 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-sm font-bold"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`absolute right-2 p-3 rounded-xl transition-all ${
              !input.trim() || isLoading ? 'text-gray-300' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
