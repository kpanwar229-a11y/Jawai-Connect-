import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Square,
  Volume2,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { TopicMotionStrip } from '../components/TopicMotionStrip';
import { useLanguage } from '../context/LanguageContext';
import { useSeo } from '../hooks/useSeo';
import { RABARI_HERITAGE_FAQS, getRouteSeoData } from '../data/seoRoutes';
import {
  MARWARI_PHRASEBOOK,
  RABARI_HERITAGE_CHAPTERS,
  type MarwariPhrase,
  type PhraseCategory,
} from '../data/rabariHeritageData';

interface RabariHeritagePageProps {
  onNavigate: (path: string) => void;
}

export function RabariHeritagePage({ onNavigate }: RabariHeritagePageProps) {
  const { t } = useLanguage();

  useSeo(getRouteSeoData('/rabari-heritage', window.location.origin));

  const [category, setCategory] = useState<PhraseCategory>('all');
  const [speechRate, setSpeechRate] = useState<number>(0.88);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (phrase: MarwariPhrase) => {
    if (!speechSupported) return;
    const synth = window.speechSynthesis;

    if (speakingId === phrase.id) {
      synth.cancel();
      setSpeakingId(null);
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(phrase.marwariPhrase);
    utterance.lang = 'en-IN';
    utterance.rate = speechRate;

    const voices = synth.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setSpeakingId(phrase.id);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(phrase.id);
    synth.speak(utterance);
  };

  const filteredPhrases =
    category === 'all'
      ? MARWARI_PHRASEBOOK
      : MARWARI_PHRASEBOOK.filter((p) => p.category === category);

  const filterTabs: { id: PhraseCategory; label: string }[] = [
    { id: 'all', label: 'All Phrases' },
    { id: 'greetings', label: 'Greetings' },
    { id: 'safari', label: 'Safari & Roads' },
    { id: 'village', label: 'Village Respect' },
    { id: 'hospitality', label: 'Hospitality' },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-16">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: 'Rabari Heritage & Marwari Phrasebook' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch border-b border-[#DDD6C9] pb-12">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-[#1C3B2E]">
            Godwar &amp; Marwar Cultural Archive · Pali District
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            Rabari Coexistence Heritage &amp; Interactive Marwari Phrasebook
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            Discover how Jawai’s Rabari (Raika) pastoral community built one of the world’s rarest peaceful coexistences with wild leopards—and learn 14 warm Marwari phrases with tap-to-listen voice pronunciation.
          </p>
          <blockquote className="py-4 border-y border-[#DDD6C9] font-serif italic text-lg sm:text-xl text-[#1C3B2E]">
            “In Jawai, the leopard is neither intruder nor spectacle—it is a centuries-old neighbor of the granite hills.”
          </blockquote>
          <TopicMotionStrip variant="camel" label="Rabari Pastoral Trail · Pali" compact />
        </div>

        <div className="lg:col-span-5 flex">
          <figure className="w-full rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0] flex flex-col">
            <div className="relative flex-1 min-h-[260px]">
              {!heroImgFailed ? (
                <img
                  src="/gallery-images/village-stone-lanes.jpg"
                  alt="Traditional rural stone lanes around Jawai and Bera villages in Pali, Rajasthan"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#E8EFEA] flex flex-col items-center justify-center p-6 text-center gap-2">
                  <BookOpen className="w-8 h-8 text-[#1C3B2E]" aria-hidden="true" />
                  <p className="font-serif text-lg text-[#1C3B2E]">
                    Godwar Village Heritage
                  </p>
                </div>
              )}
            </div>
            <figcaption className="px-4 py-3 bg-[#FDFCF9] border-t border-[#DDD6C9] text-xs font-serif italic text-[#4C524E]">
              Fig. 1 — Rural granite lanes and pastoral dwellings around the Bera–Jawai hills.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* SECTION 1: 4 ARCHIVAL HERITAGE CHAPTERS */}
      <section aria-labelledby="heritage-chapters-heading" className="space-y-8">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-[#1C3B2E]">
            Cultural Context
          </p>
          <h2
            id="heritage-chapters-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            Four Pillars of Jawai’s Living Heritage
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RABARI_HERITAGE_CHAPTERS.map((chapter) => (
            <article
              key={chapter.number}
              className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="text-xs text-[#4C524E] flex items-center gap-2">
                  <span className="font-mono font-semibold text-[#1C3B2E] tabular-nums">
                    {chapter.number}.
                  </span>
                  <span>{chapter.kickerEn}</span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug">
                  {chapter.titleEn}
                </h3>
                <p className="text-sm text-[#4C524E] leading-[1.75]">
                  {chapter.bodyEn}
                </p>
              </div>
              <p className="pt-4 border-t border-[#EFEAE0] text-xs font-medium text-[#1C3B2E]">
                {chapter.takeawayEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* SECTION 2: INTERACTIVE TAP-TO-LISTEN MARWARI PHRASEBOOK */}
      <section
        aria-labelledby="phrasebook-heading"
        className="border-t border-[#DDD6C9] pt-12 space-y-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Interactive Voice Phrasebook (Marwari · Godwari)</span>
            </div>
            <h2
              id="phrasebook-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              14 Local Marwari Phrases — Tap to Listen
            </h2>
            <p className="text-sm text-[#4C524E]">
              {speechSupported
                ? 'Tap "Listen" on any card to hear the spoken pronunciation, or switch to Slow Learn speed.'
                : 'Voice synthesis is unavailable on this browser—use the phonetic guide below each phrase.'}
            </p>
          </div>

          {/* Speed Control */}
          {speechSupported && (
            <div className="inline-flex items-center rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] p-1 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setSpeechRate(0.88)}
                className={`h-9 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  speechRate >= 0.8
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                Normal Pace
              </button>
              <button
                type="button"
                onClick={() => setSpeechRate(0.66)}
                className={`h-9 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  speechRate < 0.8
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'text-[#4C524E] hover:text-[#1A1D1B]'
                }`}
              >
                Slow Learn
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`h-10 px-4 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Phrasebook Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPhrases.map((phrase) => {
            const isSpeaking = speakingId === phrase.id;
            return (
              <div
                key={phrase.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isSpeaking
                    ? 'border-[#1C3B2E] bg-[#E8EFEA]/60'
                    : 'border-[#DDD6C9] bg-[#FDFCF9]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
                      {phrase.marwariPhrase}
                    </p>
                    <p className="font-mono text-xs text-[#1C3B2E]">{phrase.phonetic}</p>
                  </div>

                  {speechSupported && (
                    <button
                      type="button"
                      onClick={() => handleSpeak(phrase)}
                      aria-label={
                        isSpeaking
                          ? `Stop speaking ${phrase.phonetic}`
                          : `Listen to ${phrase.phonetic}`
                      }
                      className={`h-10 px-3.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isSpeaking
                          ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                          : 'border-[#DDD6C9] bg-[#F7F4EE] text-[#1C3B2E] hover:border-[#1C3B2E]'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 pt-3 border-t border-[#EFEAE0]">
                  <p className="text-sm font-medium text-[#1A1D1B]">
                    {phrase.english}
                  </p>
                  <p className="text-xs text-[#4C524E] leading-relaxed">
                    {phrase.contextEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cross Links */}
        <div className="pt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/dam-status')}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Jawai Dam Gauge &amp; Safari Clock</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/trip-pass')}
            className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] cursor-pointer"
          >
            Design Your Safari Trip Pass
          </button>
        </div>

        {/* Visible FAQs matching FAQPage JSON-LD */}
        <div className="pt-8 border-t border-[#DDD6C9] space-y-4">
          <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
            Common Questions on Rabari Coexistence &amp; Language
          </h3>
          <div className="divide-y divide-[#DDD6C9] rounded-xl border border-[#DDD6C9] bg-[#FDFCF9]">
            {RABARI_HERITAGE_FAQS.map((faq) => (
              <details key={faq.questionEn} className="group p-5">
                <summary className="list-none flex items-center justify-between gap-4 cursor-pointer text-sm font-medium text-[#1A1D1B]">
                  <span>{faq.questionEn}</span>
                  <span className="font-mono text-xs text-[#1C3B2E] shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-[#4C524E] leading-relaxed">
                  {faq.answerEn}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
