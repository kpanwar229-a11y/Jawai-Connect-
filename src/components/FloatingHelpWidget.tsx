import { useEffect } from 'react';
import { MessageCircleQuestion, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { InquiryBox } from './InquiryBox';

interface FloatingHelpWidgetProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  currentPath: string;
}

export function FloatingHelpWidget({
  isOpen,
  onOpen,
  onClose,
  currentPath,
}: FloatingHelpWidgetProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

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

  // Hide the floating trigger on /contact since the full inquiry & correction forms are already visible
  const hideTrigger = currentPath === '/contact' || isOpen;

  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          onClick={onOpen}
          aria-label={isHi ? 'फ्री जवाई ट्रिप हेल्प' : 'Need free Jawai trip help?'}
          className="fixed bottom-4 right-4 z-40 h-11 px-4 rounded-xl bg-[#1C3B2E] text-[#FDFCF9] border border-[#D6A461]/45 shadow-lg hover:bg-[#274E3E] transition-colors inline-flex items-center gap-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer"
        >
          <MessageCircleQuestion className="w-4 h-4 text-[#D6A461] shrink-0" aria-hidden="true" />
          <span>{isHi ? 'फ्री ट्रिप हेल्प' : 'Free Trip Help'}</span>
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? 'फ्री जवाई यात्रा सहायता' : 'Free Jawai Trip Help'}
          onClick={onClose}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FDFCF9] shadow-2xl border border-[#DDD6C9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-[#1C3B2E] text-[#FDFCF9] border-b border-[#2E4D3F]">
              <div className="flex items-center gap-2 text-sm font-medium">
                <MessageCircleQuestion className="w-4 h-4 text-[#D6A461] shrink-0" aria-hidden="true" />
                <span>
                  {isHi
                    ? 'फ्री जवाई ट्रिप हेल्प — होटल, सफारी या रूट पूछें'
                    : 'Free Jawai Trip Help — Ask About Stays, Safari or Routes'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isHi ? 'बंद करें' : 'Close help modal'}
                className="w-9 h-9 rounded-lg border border-[#FDFCF9]/25 inline-flex items-center justify-center text-[#FDFCF9] hover:bg-[#FDFCF9]/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-2 sm:p-4">
              <InquiryBox id="floating-help-inquiry" compact />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
