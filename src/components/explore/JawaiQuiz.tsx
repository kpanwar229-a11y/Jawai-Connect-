import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  RotateCcw,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { JAWAI_QUIZ_QUESTIONS, MATCHER_QUESTIONS } from '../../data/exploreData';
import type { PlannerStyle } from './TripPlanner';
import { useLanguage } from '../../context/LanguageContext';

interface JawaiQuizProps {
  onApplyStyleToPlanner: (style: PlannerStyle) => void;
}

type QuizMode = 'trivia' | 'matcher';

const BEST_SCORE_KEY = 'jawai_connect_quiz_best_v1';

const MATCHER_PROFILES: Record<
  PlannerStyle,
  {
    titleEn: string;
    titleHi: string;
    seasonEn: string;
    seasonHi: string;
    baseEn: string;
    baseHi: string;
    descEn: string;
    descHi: string;
  }
> = {
  wildlife: {
    titleEn: 'The Granite Leopard Tracker',
    titleHi: 'ग्रेनाइट लेपर्ड एक्सप्लोरर',
    seasonEn: 'October – April',
    seasonHi: 'अक्टूबर – अप्रैल',
    baseEn: 'Bera & Perwa Granite Belt',
    baseHi: 'बेरा और परवा ग्रेनाइट क्षेत्र',
    descEn:
      'You thrive on crisp sunrise drives, scanning sun-warmed granite outcrops for wild leopards, striped hyenas, and dramatic Aravalli ridges.',
    descHi:
      'आपको सुबह की ताज़ी हवा में 4x4 सफारी, ग्रेनाइट चट्टानों पर लेपर्ड देखना और अरावली की वादियों का रोमांच सबसे अधिक पसंद आएगा।',
  },
  scenic: {
    titleEn: 'The Jawai Dam Serenity Seeker',
    titleHi: 'जवाई बांध सुकून यात्री',
    seasonEn: 'November – February & Monsoon (Aug–Sep)',
    seasonHi: 'नवंबर – फरवरी और मानसून (अगस्त–सितंबर)',
    baseEn: 'Jawai Bandh & Sena Overlooks',
    baseHi: 'जवाई बांध और सेना क्षेत्र',
    descEn:
      'Calm golden reflections on western Rajasthan’s largest reservoir, unhurried family sunsets, and a scenic side loop to Ranakpur Jain Temple fit you best.',
    descHi:
      'पश्चिमी राजस्थान के सबसे बड़े जलाशय पर शांत सूर्यास्त, परिवार संग आरामदायक समय और रणकपुर जैन मंदिर की सैर आपके लिए एकदम सही है।',
  },
  photo: {
    titleEn: 'The Golden-Hour Bird & Sky Photographer',
    titleHi: 'नेचर और बर्ड फोटोग्राफर',
    seasonEn: 'November – February (Peak Migratory Season)',
    seasonHi: 'नवंबर – फरवरी (प्रवासी पक्षियों का मुख्य मौसम)',
    baseEn: 'Jawai Dam Shoreline & Bera Hills',
    baseHi: 'जवाई बांध किनारा और बेरा पहाड़ियां',
    descEn:
      'Demoiselle cranes at misty dawn, basking mugger crocodiles, backlit granite silhouettes, and crystal-clear Milky Way nights will keep your camera busy nonstop.',
    descHi:
      'धुंध भरी सुबह में कुरजां व फ्लेमिंगो, धूप सेंकते मगरमच्छ और तारों भरे आकाश की फोटोग्राफी आपको बेहद पसंद आएगी।',
  },
  culture: {
    titleEn: 'The Marwar Slow-Travel Storyteller',
    titleHi: 'मारवाड़ ग्रामीण संस्कृति प्रेमी',
    seasonEn: 'October – March',
    seasonHi: 'अक्टूबर – मार्च',
    baseEn: 'Sena, Bisalpur & Bera Villages',
    baseHi: 'सेना, बिसलपुर और बेरा गांव',
    descEn:
      'Dry-stone village lanes, hilltop granite shrines, Rabari pastoral traditions, and unhurried kulhad chai overlooking rural farms will steal your heart.',
    descHi:
      'पत्थर की मुंडेर वाले गांव, ऊंची चट्टानों के मंदिर, रबारी पशुपालक परंपरा और सुबह की कुल्हड़ चाय आपका दिल जीत लेगी।',
  },
};

export function JawaiQuiz({ onApplyStyleToPlanner }: JawaiQuizProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [mode, setMode] = useState<QuizMode>('trivia');

  // Trivia State
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [triviaFinished, setTriviaFinished] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const val = Number(localStorage.getItem(BEST_SCORE_KEY));
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  });

  // Matcher State
  const [mIndex, setMIndex] = useState(0);
  const [traitCounts, setTraitCounts] = useState<Record<PlannerStyle, number>>({
    wildlife: 0,
    scenic: 0,
    photo: 0,
    culture: 0,
  });
  const [matcherResult, setMatcherResult] = useState<PlannerStyle | null>(null);

  useEffect(() => {
    if (triviaFinished && score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [triviaFinished, score, bestScore]);

  const currentQuestion = JAWAI_QUIZ_QUESTIONS[qIndex];

  const handleSelectTrivia = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextTrivia = () => {
    if (qIndex + 1 < JAWAI_QUIZ_QUESTIONS.length) {
      setQIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setTriviaFinished(true);
    }
  };

  const resetTrivia = () => {
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setTriviaFinished(false);
  };

  const handleSelectMatcher = (trait: PlannerStyle) => {
    const nextCounts = { ...traitCounts, [trait]: traitCounts[trait] + 1 };
    setTraitCounts(nextCounts);

    if (mIndex + 1 < MATCHER_QUESTIONS.length) {
      setMIndex((prev) => prev + 1);
    } else {
      const winner = (Object.keys(nextCounts) as PlannerStyle[]).sort(
        (a, b) => nextCounts[b] - nextCounts[a]
      )[0];
      setMatcherResult(winner);
    }
  };

  const resetMatcher = () => {
    setMIndex(0);
    setTraitCounts({ wildlife: 0, scenic: 0, photo: 0, culture: 0 });
    setMatcherResult(null);
  };

  const rankTitle =
    score >= 9
      ? isHi
        ? 'जवाई मास्टर (Jawai Legend)'
        : 'Jawai Master'
      : score >= 6
        ? isHi
          ? 'मारवाड़ नेचुरलिस्ट'
          : 'Marwar Naturalist'
        : isHi
          ? 'जवाई यात्री (Explorer)'
          : 'Jawai Explorer';

  const shareScoreText = isHi
    ? `मैंने JAWAI CONNECT के जवाई क्विज़ में ${score}/${JAWAI_QUIZ_QUESTIONS.length} स्कोर किया (${rankTitle})! क्या आप मुझसे ज़्यादा स्कोर कर सकते हैं? https://jawaiconnect.vercel.app/explore?tab=quiz`
    : `I scored ${score}/${JAWAI_QUIZ_QUESTIONS.length} (${rankTitle}) on the JAWAI CONNECT Rajasthan Quiz! Can you beat my score? https://jawaiconnect.vercel.app/explore?tab=quiz`;

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            {isHi ? 'जवाई क्विज़ और ट्रिप स्टाइल मैचर' : 'Jawai Quiz & Trip Style Matcher'}
          </h2>
          <p className="text-sm text-[#4C524E]">
            {isHi
              ? 'अपना जवाई ज्ञान परखें या 5 सवालों से जानें कि आपके लिए जवाई का कौन सा अनुभव सबसे अच्छा रहेगा।'
              : 'Test your Jawai knowledge across 10 real facts, or answer 5 quick questions to find your ideal Jawai experience.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-1 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('trivia')}
            className={`h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'trivia'
                ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                : 'text-[#4C524E] hover:text-[#1A1D1B]'
            }`}
          >
            {isHi ? '10 सवाल क्विज़' : '10-Question Trivia'}
          </button>
          <button
            type="button"
            onClick={() => setMode('matcher')}
            className={`h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'matcher'
                ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                : 'text-[#4C524E] hover:text-[#1A1D1B]'
            }`}
          >
            {isHi ? 'ट्रिप स्टाइल टेस्ट' : 'Trip Style Matcher'}
          </button>
        </div>
      </div>

      {/* MODE 1: 10-QUESTION TRIVIA */}
      {mode === 'trivia' && (
        <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 max-w-3xl mx-auto">
          {triviaFinished ? (
            <div className="text-center space-y-5 py-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E8EFEA] text-[#1C3B2E] inline-flex items-center justify-center">
                <Award className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#1C3B2E]">{rankTitle}</p>
                <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B] tabular-nums">
                  {score} / {JAWAI_QUIZ_QUESTIONS.length}
                </h3>
                <p className="text-sm text-[#4C524E]">
                  {isHi
                    ? `आपका सर्वश्रेष्ठ स्कोर: ${Math.max(bestScore, score)} / ${JAWAI_QUIZ_QUESTIONS.length}`
                    : `Personal Best: ${Math.max(bestScore, score)} / ${JAWAI_QUIZ_QUESTIONS.length}`}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareScoreText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'स्कोर WhatsApp पर शेयर करें' : 'Share Score on WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={resetTrivia}
                  className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'फिर से खेलें' : 'Play Again'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4 text-xs text-[#4C524E]">
                <span className="font-mono tabular-nums">
                  {isHi ? 'सवाल' : 'Question'} {qIndex + 1} / {JAWAI_QUIZ_QUESTIONS.length}
                </span>
                <span className="font-mono tabular-nums text-[#1C3B2E] font-semibold">
                  {isHi ? 'स्कोर' : 'Score'}: {score}
                  {bestScore > 0 ? ` · ${isHi ? 'बेस्ट' : 'Best'}: ${bestScore}` : ''}
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[#EFEAE0] overflow-hidden">
                <div
                  className="h-full bg-[#1C3B2E] transition-all duration-300"
                  style={{
                    width: `${((qIndex + (selectedOption !== null ? 1 : 0)) / JAWAI_QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug">
                {isHi ? currentQuestion.questionHi : currentQuestion.questionEn}
              </h3>

              <div className="space-y-2.5">
                {(isHi ? currentQuestion.optionsHi : currentQuestion.optionsEn).map(
                  (option, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const revealed = selectedOption !== null;

                    let cardStyle =
                      'border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]';
                    if (revealed) {
                      if (isCorrect) {
                        cardStyle = 'border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E] font-medium';
                      } else if (isPicked && !isCorrect) {
                        cardStyle = 'border-[#9B4A37] bg-[#F9ECE8] text-[#7A3E2D]';
                      } else {
                        cardStyle = 'border-[#DDD6C9] bg-[#F7F4EE]/50 text-[#4C524E]';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={revealed}
                        onClick={() => handleSelectTrivia(idx)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm flex items-center justify-between gap-3 transition-colors ${
                          revealed ? 'cursor-default' : 'cursor-pointer'
                        } ${cardStyle}`}
                      >
                        <span>{option}</span>
                        {revealed && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-[#1C3B2E] shrink-0" />
                        )}
                        {revealed && isPicked && !isCorrect && (
                          <XCircle className="w-5 h-5 text-[#9B4A37] shrink-0" />
                        )}
                      </button>
                    );
                  }
                )}
              </div>

              {selectedOption !== null && (
                <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-4 space-y-3">
                  <p className="text-sm text-[#1A1D1B] leading-relaxed">
                    {isHi ? currentQuestion.explanationHi : currentQuestion.explanationEn}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextTrivia}
                    className="h-10 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {qIndex + 1 < JAWAI_QUIZ_QUESTIONS.length
                        ? isHi
                          ? 'अगला सवाल'
                          : 'Next Question'
                        : isHi
                          ? 'अपना स्कोर देखें'
                          : 'See Final Score'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: 5-QUESTION TRIP STYLE MATCHER */}
      {mode === 'matcher' && (
        <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 max-w-3xl mx-auto">
          {matcherResult ? (
            <div className="space-y-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{isHi ? 'आपका परफेक्ट जवाई मैच' : 'Your Jawai Travel Profile'}</span>
              </div>
              <h3 className="font-serif text-3xl font-medium text-[#1A1D1B]">
                {isHi
                  ? MATCHER_PROFILES[matcherResult].titleHi
                  : MATCHER_PROFILES[matcherResult].titleEn}
              </h3>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {isHi
                  ? MATCHER_PROFILES[matcherResult].descHi
                  : MATCHER_PROFILES[matcherResult].descEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#4C524E]">
                    {isHi ? 'सुझाया गया मौसम' : 'Recommended Season'}
                  </p>
                  <p className="text-sm font-semibold text-[#1A1D1B] mt-1">
                    {isHi
                      ? MATCHER_PROFILES[matcherResult].seasonHi
                      : MATCHER_PROFILES[matcherResult].seasonEn}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#4C524E]">
                    {isHi ? 'सुझाया गया क्षेत्र' : 'Best Area Base'}
                  </p>
                  <p className="text-sm font-semibold text-[#1A1D1B] mt-1">
                    {isHi
                      ? MATCHER_PROFILES[matcherResult].baseHi
                      : MATCHER_PROFILES[matcherResult].baseEn}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onApplyStyleToPlanner(matcherResult)}
                  className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isHi ? 'इस स्टाइल के लिए ट्रिप प्लान बनाएं' : 'Generate Itinerary For This Style'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={resetMatcher}
                  className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{isHi ? 'फिर से करें' : 'Retake'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-[#4C524E]">
                <span className="font-mono tabular-nums">
                  {isHi ? 'चरण' : 'Step'} {mIndex + 1} / {MATCHER_QUESTIONS.length}
                </span>
                <span>{isHi ? 'जवाई स्टाइल मैचर' : 'Jawai Style Matcher'}</span>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
                {isHi
                  ? MATCHER_QUESTIONS[mIndex].questionHi
                  : MATCHER_QUESTIONS[mIndex].questionEn}
              </h3>

              <div className="space-y-2.5">
                {MATCHER_QUESTIONS[mIndex].options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectMatcher(opt.trait)}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] text-left text-sm text-[#1A1D1B] hover:border-[#1C3B2E] hover:bg-[#E8EFEA]/50 transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <span>{isHi ? opt.labelHi : opt.labelEn}</span>
                    <ArrowRight className="w-4 h-4 text-[#4C524E] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
