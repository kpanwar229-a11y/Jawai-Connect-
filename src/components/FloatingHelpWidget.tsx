import { useEffect, useState } from 'react';
import { Bot, Mail, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { InquiryBox } from './InquiryBox';
import { JawaiChatBot } from './JawaiChatBot';

interface FloatingHelpWidgetProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function FloatingHelpWidget({
  isOpen,
  onOpen,
  onClose,
  currentPath,
  onNavigate,
}: FloatingHelpWidgetProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [activeTab, setActiveTab] = useState<'bot' | 'inquiry'>('bot');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Keep launcher visible across pages except when modal is already open
  const hideTrigger = isOpen;

  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          onClick={() => {
            setActiveTab('bot');
            onOpen();
          }}
          aria-label={isHi ? 'जवाई AI ट्रिप गाइड खोलें' : 'Open Jawai AI Travel Guide'}
          className="fixed bottom-4 right-4 z-40 h-11 px-4 rounded-xl bg-[#1C3B2E] text-[#FDFCF9] border border-[#D6A461]/55 shadow-lg hover:bg-[#274E3E] transition-colors inline-flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#D6A461] shrink-0" aria-hidden="true" />
          <span>{isHi ? 'जवाई AI गाइड' : 'Jawai AI Guide'}</span>
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'जवाई AI यात्रा सहायक व सहायता' : 'Jawai AI Travel Guide & Help'}
          onClick={onClose}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl bg-[#FDFCF9] shadow-2xl border border-[#DDD6C9] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#1C3B2E] text-[#FDFCF9] border-b border-[#2E4D3F]">
              <div className="flex items-center gap-2 text-sm font-medium min-w-0">
                <Bot className="w-4 h-4 text-[#D6A461] shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {isHi
                    ? 'जवाई AI गाइड — होटल, सफारी और रूट सहायता'
                    : 'Jawai AI Guide — Stays, Safari & Route Assistant'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isHi ? 'बंद करें' : 'Close assistant'}
                className="w-9 h-9 rounded-lg border border-[#FDFCF9]/25 inline-flex items-center justify-center text-[#FDFCF9] hover:bg-[#FDFCF9]/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher Tabs: AI Travel Bot vs Direct Inquiry */}
            <div
              className="grid grid-cols-2 bg-[#EFEAE0] border-b border-[#DDD6C9] p-1 gap-1"
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'bot'}
                onClick={() => setActiveTab('bot')}
                className={`h-9 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'bot'
                    ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHi ? 'AI ट्रिप बोट (फ्री)' : 'AI Trip Bot (Free)'}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'inquiry'}
                onClick={() => setActiveTab('inquiry')}
                className={`h-9 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'inquiry'
                    ? 'bg-[#FDFCF9] text-[#1C3B2E] shadow-xs'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {currentPath === '/contact'
                    ? isHi
                      ? 'संपर्क फ़ॉर्म'
                      : 'Inquiry Form'
                    : isHi
                      ? 'सीधा संदेश भेजें'
                      : 'Send Direct Inquiry'}
                </span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === 'bot' ? (
                <JawaiChatBot onNavigate={onNavigate} onCloseParent={onClose} />
              ) : (
                <div className="p-2 sm:p-4">
                  <InquiryBox id="floating-help-inquiry" compact />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
