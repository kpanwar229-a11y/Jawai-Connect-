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

interface JawaiQuizProps {
  onApplyStyleToPlanner: (style: PlannerStyle) => void;
}

type QuizMode = 'trivia' | 'matcher';

const BEST_SCORE_KEY = 'jawai_connect_quiz_best_v1';

const MATCHER_PROFILES: Record<
  PlannerStyle,
  {
    titleEn: string;
    seasonEn: string;
    baseEn: string;
    descEn: string;
  }
> = {
  wildlife: {
    titleEn: 'The Granite Leopard Tracker',
    seasonEn: 'October – April',
    baseEn: 'Bera & Perwa Granite Belt',
    descEn:
      'You thrive on crisp sunrise drives, scanning sun-warmed granite outcrops for wild leopards, striped hyenas, and dramatic Aravalli ridges.',
  },
  scenic: {
    titleEn: 'The Jawai Dam Serenity Seeker',
    seasonEn: 'November – February & Monsoon (Aug–Sep)',
    baseEn: 'Jawai Bandh & Sena Overlooks',
    descEn:
      'Calm golden reflections on western Rajasthan’s largest reservoir, unhurried family sunsets, and a scenic side loop to Ranakpur Jain Temple fit you best.',
  },
  photo: {
    titleEn: 'The Golden-Hour Bird & Sky Photographer',
    seasonEn: 'November – February (Peak Migratory Season)',
    baseEn: 'Jawai Dam Shoreline & Bera Hills',
    descEn:
      'Demoiselle cranes at misty dawn, basking mugger crocodiles, backlit granite silhouettes, and crystal-clear Milky Way nights will keep your camera busy nonstop.',
  },
  culture: {
    titleEn: 'The Marwar Slow-Travel Storyteller',
    seasonEn: 'October – March',
    baseEn: 'Sena, Bisalpur & Bera Villages',
    descEn:
      'Dry-stone village lanes, hilltop granite shrines, Rabari pastoral traditions, and unhurried kulhad chai overlooking rural farms will steal your heart.',
  },
};

export function JawaiQuiz({ onApplyStyleToPlanner }: JawaiQuizProps) {
  const [mode, setMode] = useState<QuizMode>('trivia');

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
    score >= 9 ? 'Jawai Master' : score >= 6 ? 'Marwar Naturalist' : 'Jawai Explorer';

  const shareScoreText = `I scored ${score}/${JAWAI_QUIZ_QUESTIONS.length} (${rankTitle}) on the JAWAI CONNECT Rajasthan Quiz! Can you beat my score? https://jawaiconnect.vercel.app/explore?tab=quiz`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            Jawai Quiz & Trip Style Matcher
          </h2>
          <p className="text-sm text-[#4C524E]">
            Test your Jawai knowledge across 10 real facts, or answer 5 quick questions to find your ideal Jawai experience.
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
            10-Question Trivia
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
            Trip Style Matcher
          </button>
        </div>
      </div>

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
                  Personal Best: {Math.max(bestScore, score)} / {JAWAI_QUIZ_QUESTIONS.length}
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
                  <span>Share Score on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={resetTrivia}
                  className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4 text-xs text-[#4C524E]">
                <span className="font-mono tabular-nums">
                  Question {qIndex + 1} / {JAWAI_QUIZ_QUESTIONS.length}
                </span>
                <span className="font-mono tabular-nums text-[#1C3B2E] font-semibold">
                  Score: {score}
                  {bestScore > 0 ? ` · Best: ${bestScore}` : ''}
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
                {currentQuestion.questionEn}
              </h3>

              <div className="space-y-2.5">
                {currentQuestion.optionsEn.map((option, idx) => {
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
                })}
              </div>

              {selectedOption !== null && (
                <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-4 space-y-3">
                  <p className="text-sm text-[#1A1D1B] leading-relaxed">
                    {currentQuestion.explanationEn}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextTrivia}
                    className="h-10 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {qIndex + 1 < JAWAI_QUIZ_QUESTIONS.length
                        ? 'Next Question'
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

      {mode === 'matcher' && (
        <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 max-w-3xl mx-auto">
          {matcherResult ? (
            <div className="space-y-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Your Jawai Travel Profile</span>
              </div>
              <h3 className="font-serif text-3xl font-medium text-[#1A1D1B]">
                {MATCHER_PROFILES[matcherResult].titleEn}
              </h3>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {MATCHER_PROFILES[matcherResult].descEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#4C524E]">Recommended Season</p>
                  <p className="text-sm font-semibold text-[#1A1D1B] mt-1">
                    {MATCHER_PROFILES[matcherResult].seasonEn}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#4C524E]">Best Area Base</p>
                  <p className="text-sm font-semibold text-[#1A1D1B] mt-1">
                    {MATCHER_PROFILES[matcherResult].baseEn}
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
                  <span>Generate Itinerary For This Style</span>
                </button>
                <button
                  type="button"
                  onClick={resetMatcher}
                  className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm font-medium text-[#1A1D1B] hover:border-[#1C3B2E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Retake</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-[#4C524E]">
                <span className="font-mono tabular-nums">
                  Step {mIndex + 1} / {MATCHER_QUESTIONS.length}
                </span>
                <span>Jawai Style Matcher</span>
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
                {MATCHER_QUESTIONS[mIndex].questionEn}
              </h3>

              <div className="space-y-2.5">
                {MATCHER_QUESTIONS[mIndex].options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectMatcher(opt.trait)}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] text-left text-sm text-[#1A1D1B] hover:border-[#1C3B2E] hover:bg-[#E8EFEA]/50 transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <span>{opt.labelEn}</span>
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
