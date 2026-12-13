import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bot, Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  generateOfflineJawaiReply,
  getRelevantJawaiActions,
  type BotActionLink,
} from '../services/jawaiOfflineBot';
import { getGoogleBillingDayKey, getGoogleBillingMonthKey } from '../services/googleQuotaGuard';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  source?: 'ai' | 'offline';
  actions?: BotActionLink[];
}

interface JawaiChatBotProps {
  onNavigate: (path: string) => void;
  onCloseParent?: () => void;
}

const AI_PAUSE_STORAGE_KEY = 'jawai_ai_chat_pause_v1';

interface AiPauseState {
  day: string;
  month: string;
  pausedForMonth?: boolean;
  pausedForDay?: boolean;
}

function isLocalAiPaused(): boolean {
  try {
    const raw = window.localStorage.getItem(AI_PAUSE_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<AiPauseState>;
    const today = getGoogleBillingDayKey();
    const thisMonth = getGoogleBillingMonthKey();
    if (parsed.pausedForMonth && parsed.month === thisMonth) return true;
    if (parsed.pausedForDay && parsed.day === today) return true;
    return false;
  } catch {
    return false;
  }
}

function setLocalAiPaused(scope: 'day' | 'month'): void {
  try {
    const payload: AiPauseState = {
      day: getGoogleBillingDayKey(),
      month: getGoogleBillingMonthKey(),
      pausedForDay: scope === 'day',
      pausedForMonth: scope === 'month',
    };
    window.localStorage.setItem(AI_PAUSE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Safely renders plain text with line breaks and **bold** spans without raw HTML injection.
 */
function FormattedBotText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) return <div key={lineIdx} className="h-1" />;
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={lineIdx} className="whitespace-pre-wrap break-words">
            {parts.map((part, partIdx) =>
              part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
                <strong key={partIdx} className="font-semibold text-[#1A1D1B]">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={partIdx}>{part}</span>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

const STARTER_PROMPTS = {
  en: [
    'Best hotels & camps near Bijapur and Bera?',
    'Leopard safari timings & Gypsy guide info',
    'How to reach Jawai by train or airport?',
    'Plan a 2-day Jawai trip with budget',
  ],
  hi: [
    'बीजापुर और बेरा के पास होटल व रिसॉर्ट बताएं',
    'लेपर्ड सफारी का समय और जिप्सी गाइड जानकारी',
    'ट्रेन या एयरपोर्ट से जवाई कैसे पहुँचें?',
    '2 दिन का जवाई ट्रिप प्लान और बजट बताएं',
  ],
};

function createWelcomeMessage(lang: 'en' | 'hi'): ChatMessage {
  return {
    id: 'welcome',
    role: 'model',
    source: 'offline',
    text:
      lang === 'hi'
        ? 'नमस्ते! मैं **JAWAI CONNECT यात्रा गाइड** हूँ। मुझसे जवाई बांध, बेरा, बीजापुर के होटल/रिसॉर्ट, लेपर्ड सफारी टाइमिंग, ट्रेन/एयरपोर्ट रूट, बजट या मौसम के बारे में कुछ भी पूछें।'
        : 'Namaste! I am the **JAWAI CONNECT Travel Guide**. Ask me about hotels & camps in Bera or Bijapur, leopard safari timings, trains & airports, trip budgets, or the best season to visit Jawai.',
    actions: [
      { label: lang === 'hi' ? 'जवाई के होटल देखें' : 'Browse Jawai Hotels', path: '/map?category=hotels' },
      { label: lang === 'hi' ? 'लोकल जिप्सी ड्राइवर' : 'Local Gypsy Drivers', path: '/drivers' },
    ],
  };
}

export function JawaiChatBot({ onNavigate, onCloseParent }: JawaiChatBotProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage(lang)]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [usingOfflineMode, setUsingOfflineMode] = useState<boolean>(() => isLocalAiPaused());
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  // Reset welcome message language if user has not sent any messages yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === 'welcome') {
        return [createWelcomeMessage(lang)];
      }
      return prev;
    });
  }, [lang]);

  const handleActionClick = (path: string) => {
    if (!path.startsWith('/')) return;
    onNavigate(path);
    onCloseParent?.();
  };

  const handleResetChat = () => {
    setMessages([createWelcomeMessage(lang)]);
    setInput('');
  };

  const handleSend = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim().slice(0, 400);
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setInput('');
    setSending(true);

    // If free AI quota is already paused for today/month, answer instantly via 100% free Built-in Jawai Smart Guide
    if (usingOfflineMode || isLocalAiPaused()) {
      const offline = generateOfflineJawaiReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}_off`,
          role: 'model',
          source: 'offline',
          text: offline.reply,
          actions: offline.actions,
        },
      ]);
      setUsingOfflineMode(true);
      setSending(false);
      return;
    }

    try {
      const res = await fetch('/api/jawai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          history: nextHistory.slice(0, -1),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        aiAvailable?: boolean;
        reply?: string;
        reason?: string;
      };

      if (res.ok && data.aiAvailable && typeof data.reply === 'string' && data.reply.trim()) {
        const actions = getRelevantJawaiActions(trimmed, lang);
        setMessages((prev) => [
          ...prev,
          {
            id: `m_${Date.now()}_ai`,
            role: 'model',
            source: 'ai',
            text: data.reply!.trim(),
            actions,
          },
        ]);
        return;
      }

      // Free AI quota reached or temporarily unavailable -> seamlessly switch to Built-in Free Guide
      if (data.reason === 'monthly_cap') {
        setLocalAiPaused('month');
        setUsingOfflineMode(true);
      } else if (
        data.reason === 'daily_cap' ||
        data.reason === 'quota_exceeded' ||
        data.reason === 'key_not_configured'
      ) {
        setLocalAiPaused('day');
        setUsingOfflineMode(true);
      }

      const offline = generateOfflineJawaiReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}_fb`,
          role: 'model',
          source: 'offline',
          text: offline.reply,
          actions: offline.actions,
        },
      ]);
    } catch {
      const offline = generateOfflineJawaiReply(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}_netfb`,
          role: 'model',
          source: 'offline',
          text: offline.reply,
          actions: offline.actions,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const starters = STARTER_PROMPTS[lang];

  return (
    <div className="flex flex-col h-[520px] max-h-[68vh] bg-[#F7F4EE]">
      {/* Compact Mode Strip */}
      <div className="px-4 py-2 bg-[#EFEAE0]/80 border-b border-[#DDD6C9] flex items-center justify-between gap-2 text-[11px] text-[#4C524E]">
        <div className="flex items-center gap-1.5 min-w-0">
          {usingOfflineMode ? (
            <Bot className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#7A3E2D] shrink-0" aria-hidden="true" />
          )}
          <span className="truncate font-medium text-[#1A1D1B]">
            {usingOfflineMode
              ? isHi
                ? 'बिल्ट-इन फ्री जवाई स्मार्ट गाइड सक्रिय'
                : 'Built-in Free Jawai Smart Guide Active'
              : isHi
                ? 'फ्री AI जवाई सहायक + ऑटो ऑफ़लाइन बैकअप'
                : 'Free AI Jawai Assistant + Auto Offline Backup'}
          </span>
        </div>
        {messages.length > 1 && (
          <button
            type="button"
            onClick={handleResetChat}
            className="inline-flex items-center gap-1 text-[#4C524E] hover:text-[#1C3B2E] font-medium shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>{isHi ? 'नई चैट' : 'New Chat'}</span>
          </button>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-xs ${
                  isUser
                    ? 'bg-[#1C3B2E] text-[#FDFCF9] rounded-br-sm'
                    : 'bg-[#FDFCF9] text-[#1A1D1B] border border-[#DDD6C9] rounded-bl-sm'
                }`}
              >
                {isUser ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>
                ) : (
                  <>
                    <FormattedBotText text={msg.text} />
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#EFEAE0] flex flex-wrap gap-1.5">
                        {msg.actions.map((act) => (
                          <button
                            key={act.path}
                            type="button"
                            onClick={() => handleActionClick(act.path)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E8EFEA] hover:bg-[#DCE7E0] text-[#1C3B2E] text-xs font-medium transition-colors cursor-pointer"
                          >
                            <span>{act.label}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              {!isUser && msg.id !== 'welcome' && (
                <span className="mt-1 px-1 text-[10px] text-[#4C524E]">
                  {msg.source === 'ai'
                    ? isHi
                      ? 'जवाई AI गाइड'
                      : 'Jawai AI Guide'
                    : isHi
                      ? 'बिल्ट-इन फ्री जवाई गाइड'
                      : 'Built-in Free Jawai Guide'}
                </span>
              )}
            </div>
          );
        })}

        {sending && (
          <div className="flex items-start">
            <div className="rounded-2xl rounded-bl-sm bg-[#FDFCF9] border border-[#DDD6C9] px-4 py-2.5 text-xs text-[#4C524E] inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1C3B2E]" aria-hidden="true" />
              <span>{isHi ? 'जवाब तैयार हो रहा है...' : 'Thinking about Jawai...'}</span>
            </div>
          </div>
        )}

        {/* Quick Starter Chips on fresh chat */}
        {messages.length === 1 && !sending && (
          <div className="pt-1 space-y-2">
            <p className="text-[11px] font-medium text-[#4C524E]">
              {isHi ? 'लोकप्रिय सवाल:' : 'Quick questions:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {starters.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void handleSend(prompt)}
                  className="text-left px-3 py-2 rounded-lg bg-[#FDFCF9] border border-[#DDD6C9] hover:border-[#1C3B2E] text-xs text-[#1A1D1B] hover:text-[#1C3B2E] transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="p-3 bg-[#FDFCF9] border-t border-[#DDD6C9] flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={400}
          placeholder={
            isHi
              ? 'जवाई होटल, सफारी, ट्रेन या बजट पूछें...'
              : 'Ask about Jawai hotels, safari, trains, budget...'
          }
          aria-label={isHi ? 'जवाई सवाल लिखें' : 'Ask a Jawai travel question'}
          className="flex-1 h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/80 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] transition-colors"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label={isHi ? 'भेजें' : 'Send message'}
          className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] hover:bg-[#274E3E] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-1.5 text-sm font-medium shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{isHi ? 'भेजें' : 'Send'}</span>
        </button>
      </form>
    </div>
  );
}
