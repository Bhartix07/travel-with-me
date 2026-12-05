import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2 } from 'lucide-react';
import api from '../services/api.js';

const SUGGESTIONS = [
  'How can I travel from Kochi to Munnar?',
  'जयपुर के प्रमुख दर्शनीय स्थल बताओ',
  'What food should I try in Goa?',
  'Best places to visit in Manali and Shimla?',
];

export default function ChatPage() {
  const [language, setLanguage] = useState('auto');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Namaste! Ask me anything about Rajasthan, Kerala, Goa, or Himachal Pradesh in English or Hindi. My answers are grounded directly in the Travel With Me database.',
      mode: 'ready',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const { data } = await api.post('/chat', { message: msg, language });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          mode: data.mode,
          sources: data.sources,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err.response?.data?.message || 'Unable to reach AI assistant right now.',
          mode: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        text: 'Namaste! Ask me about a destination, attraction, food, or route in English or Hindi.',
        mode: 'ready',
      },
    ]);
    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <Bot className="w-8 h-8 text-saffron-600" /> Grounded AI Travel Assistant
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Answers cite verified database records and clearly flag unverified fares.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1 text-xs font-semibold">
          {[
            { id: 'auto', label: 'Auto' },
            { id: 'en', label: 'English' },
            { id: 'hi', label: 'हिन्दी' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLanguage(opt.id)}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                language === opt.id ? 'bg-saffron-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendMessage(s)}
            className="text-xs px-3 py-2 rounded-lg bg-[#fffaf4] text-slate-700 border border-[#d7cdb8] hover:border-saffron-500"
          >
            {s}
          </button>
        ))}
        <button
          type="button"
          onClick={clearChat}
          className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg text-slate-500 hover:text-slate-800"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#d7cdb8] shadow-sm flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#17343a] text-white'
                    : 'bg-[#f7f5ef] text-slate-800 border border-[#ddd5c4]'
                }`}
              >
                {m.text}
                {m.mode && m.mode !== 'ready' && (
                  <div className="mt-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 flex flex-wrap gap-2">
                    <span className="font-semibold">Mode: {m.mode}</span>
                    {m.sources?.cities?.length > 0 && (
                      <span>· Cities: {m.sources.cities.join(', ')}</span>
                    )}
                    {m.sources?.transports?.length > 0 && (
                      <span>· Transport: {m.sources.transports.join(', ')}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500 italic">Searching the travel database...</div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-200 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in English or Hindi (e.g. Kochi to Munnar transport, Jaipur attractions)..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-xl bg-saffron-600 text-white font-semibold text-sm hover:bg-saffron-700 disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
