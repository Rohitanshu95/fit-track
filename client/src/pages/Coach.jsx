import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Send, Bot, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api/client.js';
import { useDate } from '../context/DateContext.jsx';
import { formatDisplayDate, shiftDate } from '../utils/date.js';
import MobileShell from '../components/layout/MobileShell.jsx';

const QUICK_PROMPTS = [
  'How am I doing today?',
  'What should I eat to hit my protein?',
  'Summarize my last 7 days.',
];

export default function Coach() {
  const { selectedDate, setSelectedDate, todayStr } = useDate();
  const [messages, setMessages] = useState([]);
  const [session, setSession] = useState({ used: 0, limit: 5, remaining: 5 });
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  const loadThread = useCallback(async () => {
    setError('');
    try {
      const res = await api.getChat(selectedDate);
      setMessages(res.messages || []);
      if (res.session) setSession(res.session);
    } catch {
      setMessages([]);
      setSession({ used: 0, limit: 5, remaining: 5 });
    }
  }, [selectedDate]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const limitReached = session.remaining <= 0;

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending || limitReached) return;
    setError('');
    setInput('');
    setSending(true);

    const optimisticUser = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await api.sendChat({ date: selectedDate, message: trimmed });
      setMessages((prev) => [
        ...prev.filter((m) => m._id !== optimisticUser._id),
        res.userMessage,
        res.assistantMessage,
      ]);
      if (res.session) setSession(res.session);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m._id !== optimisticUser._id));
      setError(err.message || 'Coach is unavailable right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <MobileShell>
      <div className="flex flex-col h-[calc(100dvh-5rem)] px-5 pt-4 safe-top">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-volt/15 border border-volt/30 flex items-center justify-center text-volt">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-base leading-tight">FitTrack Coach</h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums border ${
                    limitReached
                      ? 'bg-danger/15 border-danger/30 text-danger'
                      : 'bg-volt/15 border-volt/30 text-volt'
                  }`}
                >
                  {session.remaining}/{session.limit} left
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Grounded in your real logs</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-card border border-white/[0.08] rounded-full p-1">
            <button
              type="button"
              onClick={() => setSelectedDate(shiftDate(selectedDate, -1))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-1.5 text-[11px] font-semibold min-w-[64px] text-center">
              {formatDisplayDate(selectedDate)}
            </span>
            <button
              type="button"
              disabled={selectedDate >= todayStr}
              onClick={() => setSelectedDate(shiftDate(selectedDate, 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3 no-scrollbar">
          {messages.length === 0 && !sending && (
            <div className="py-8 text-center space-y-4">
              <p className="text-xs text-zinc-400 max-w-[260px] mx-auto">
                Ask about your calories, protein gap, workouts, or 7-day trend for{' '}
                <span className="text-zinc-200 font-medium">{formatDisplayDate(selectedDate)}</span>.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="px-3.5 py-2 rounded-full bg-card border border-white/[0.08] text-xs font-medium text-zinc-200 active:scale-95"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <motion.div
              key={msg._id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-volt text-white font-medium rounded-br-sm'
                    : 'bg-card border border-white/[0.08] text-zinc-100 rounded-bl-sm'
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl bg-card border border-white/[0.08] text-xs text-zinc-400 animate-pulse">
                Reviewing your data...
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        {limitReached && (
          <div className="mb-2 px-3.5 py-2.5 rounded-xl bg-card border border-volt/30 text-xs text-zinc-300 text-center">
            Daily limit reached ({session.limit}/{session.limit} chats used). Come back tomorrow!
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="pt-2 pb-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            disabled={limitReached}
            onChange={(e) => setInput(e.target.value)}
            placeholder={limitReached ? 'Daily limit reached (5/5)' : 'Ask your coach...'}
            className="flex-1 min-h-[48px] px-4 rounded-2xl bg-card border border-white/[0.08] text-sm focus:outline-none focus:border-volt disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || limitReached}
            aria-label="Send message"
            className="w-12 h-12 rounded-2xl bg-volt text-white flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </MobileShell>
  );
}
