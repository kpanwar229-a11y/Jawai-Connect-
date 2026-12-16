import type { HomeFaqItem } from '../data/seoRoutes';
import { useLanguage } from '../context/LanguageContext';

interface SeoFaqSectionProps {
  faqs: HomeFaqItem[];
  titleEn?: string;
  titleHi?: string;
  className?: string;
}

export function SeoFaqSection({
  faqs,
  titleEn = 'Frequently Asked Questions',
  titleHi = 'अक्सर पूछे जाने वाले प्रश्न',
  className = '',
}: SeoFaqSectionProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  if (faqs.length === 0) return null;

  return (
    <section
      aria-label={isHi ? titleHi : titleEn}
      className={`pt-8 border-t border-[#DDD6C9] space-y-4 ${className}`}
    >
      <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
        {isHi ? titleHi : titleEn}
      </h2>
      <div className="space-y-3">
        {faqs.map((faq) => (
          <details
            key={faq.questionEn}
            open
            className="jc-faq-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:p-5"
          >
            <summary className="cursor-pointer list-none font-serif text-base sm:text-lg font-medium text-[#1A1D1B] hover:text-[#1C3B2E] transition-colors">
              {isHi ? faq.questionHi : faq.questionEn}
            </summary>
            <p className="mt-2 text-sm sm:text-[15px] text-[#4C524E] leading-relaxed">
              {isHi ? faq.answerHi : faq.answerEn}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
