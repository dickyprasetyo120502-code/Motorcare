import React, { useState } from 'react';
import { Bot, Loader2, Send, Sparkles, User as UserIcon } from 'lucide-react';
import { api } from '../api/client';
import type { User } from '../types/motocare';

interface AiAssistantPageProps {
  user: User;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const quickPrompts = [
  'Cek jadwal servis terdekat motor saya',
  'Kenapa tarikan motor terasa berat?',
  'Kapan sebaiknya saya ganti oli mesin?',
  'Apa tanda kampas rem perlu diganti?',
];

export const AiAssistantPage: React.FC<AiAssistantPageProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Halo ${user.name.split(' ')[0]}! Saya Asisten AI MotoCare. Ceritakan keluhan motor kamu atau tanyakan jadwal perawatan terdekat.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.chatAi({ userId: user.id, message: trimmed });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Gagal menghubungi Asisten AI. Pastikan GEMINI_API_KEY sudah diisi di backend/.env.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          Asisten AI <Sparkles className="w-5 h-5 text-emerald-600" />
        </h2>
        <p className="text-sm text-slate-500">
          Tanya jawab keluhan motor & cek rekomendasi perawatan
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-500 text-xs font-medium text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Box */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col h-[calc(100dvh-270px)] min-h-[380px] max-h-[560px] overflow-hidden">
        <div className="flex-1 p-5 space-y-4 overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {msg.role === 'user' ? (
                  <UserIcon className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white rounded-tr-xs'
                    : 'bg-slate-100 text-slate-800 rounded-tl-xs'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400 pl-11">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              Asisten AI sedang mengetik...
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-100 flex items-center gap-2.5 bg-slate-50/50"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis keluhan atau pertanyaan seputar motor kamu..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Kirim
          </button>
        </form>
      </div>
    </div>
  );
};
