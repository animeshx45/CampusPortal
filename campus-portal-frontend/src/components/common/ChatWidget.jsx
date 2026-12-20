import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { chatApi } from '../../api/endpoints';

export const ASK_AI_EVENT = 'campus_portal_ask_ai';

const QUICK_PROMPTS = [
  'Which placement drives am I eligible for?',
  'Any upcoming hackathons or workshops?',
  'What is the highest placement package?',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! Ask me about upcoming campus events, clubs, placement drives, eligibility, or hiring stats.',
};

function extractReplyText(data) {
  if (typeof data === 'string') return data.trim();
  if (data && typeof data === 'object') {
    return data.reply || data.answer || data.response || data.message || JSON.stringify(data);
  }
  return '';
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const sendMessage = useCallback(
    async (textToSend) => {
      const trimmed = (textToSend ?? input).trim();
      if (!trimmed || sending) return;

      const userMsg = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: trimmed,
      };

      setMessages((prev) => [...prev, userMsg]);
      if (textToSend == null) setInput('');
      setSending(true);

      try {
        const res = await chatApi.ask(trimmed);
        const reply = extractReplyText(res?.data) || 'No response received from AI service.';
        setMessages((prev) => [
          ...prev,
          { id: `a_${Date.now()}`, role: 'assistant', text: reply },
        ]);
      } catch (err) {
        const errMsg =
          (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'AI assistant is currently unavailable. Please try again later.';
        setMessages((prev) => [
          ...prev,
          { id: `e_${Date.now()}`, role: 'assistant', text: errMsg, isError: true },
        ]);
      } finally {
        setSending(false);
      }
    },
    [input, sending]
  );

  useEffect(() => {
    const handleExternalPrompt = (e) => {
      const prompt = e.detail?.prompt?.trim();
      setOpen(true);
      if (prompt) {
        sendMessage(prompt);
      }
    };
    window.addEventListener(ASK_AI_EVENT, handleExternalPrompt);
    return () => window.removeEventListener(ASK_AI_EVENT, handleExternalPrompt);
  }, [sendMessage]);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[calc(100vw-2.5rem)] sm:w-[360px] h-[460px] max-h-[76vh] bg-white dark:bg-[#0B0B0D] border border-zinc-200 dark:border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden syncra-modal-enter">
          {/* Header */}
          <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between bg-white dark:bg-[#08080A]">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-black flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-zinc-950 dark:text-white leading-tight">
                  CampusPortal AI
                </p>
                <p className="text-[10.5px] text-zinc-500 dark:text-zinc-400 leading-tight">
                  Campus &amp; Placement Assistant
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Close chat"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 bg-zinc-50/70 dark:bg-[#050507]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[84%] px-3 py-2 rounded-xl text-[12.5px] leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-black rounded-br-sm'
                        : msg.isError
                        ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 rounded-bl-sm'
                        : 'bg-white text-zinc-950 border border-zinc-200 dark:bg-[#111113] dark:text-zinc-100 dark:border-white/10 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {messages.length === 1 && !sending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/30 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-xl rounded-bl-sm bg-white dark:bg-[#111113] border border-zinc-200 dark:border-white/10 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Cursor-Style Pill Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 border-t border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#08080A]"
          >
            <div className="flex items-center gap-1.5 pl-3.5 pr-1.5 py-1 rounded-lg bg-zinc-50 dark:bg-[#111113] border border-zinc-200 dark:border-white/10 focus-within:border-zinc-400 dark:focus-within:border-white/30 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask CampusPortal AI..."
                disabled={sending}
                className="flex-1 h-8 text-[12.5px] bg-transparent text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="w-8 h-8 rounded-md bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        data-tour="ask-ai"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        className="h-10 px-4 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 shadow-lg hover:shadow-xl flex items-center gap-2 text-[12.5px] font-semibold transition-all active:scale-95 cursor-pointer"
      >
        {open ? (
          <>
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Close</span>
          </>
        ) : (
          <>
            <Bot className="w-4 h-4" />
            <span>Ask AI</span>
          </>
        )}
      </button>
    </div>
  );
}
