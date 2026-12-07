import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronRight, RotateCcw, TrendingUp, XCircle } from 'lucide-react';
import { BADGE_DEFINITIONS, QUIZ_PACKS } from '../data/healthData';
import { UI_TRANSLATIONS } from '../data/i18n';
import { LanguageCode, QuizPack } from '../types';

interface QuizAndBadgesProps {
  language: LanguageCode;
  earnedBadgeIds: string[];
  quizScores: Record<string, number>;
  totalAttempts: number;
  onQuizCompleted: (
    quizId: string,
    assessmentType: QuizPack['assessmentType'],
    score: number,
    totalQuestions: number,
    badgeId: string
  ) => void;
}

export const QuizAndBadges: React.FC<QuizAndBadgesProps> = ({
  language,
  earnedBadgeIds,
  quizScores,
  totalAttempts,
  onQuizCompleted,
}) => {
  const [activeQuizId, setActiveQuizId] = useState<string>(QUIZ_PACKS[0].id);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const copy = UI_TRANSLATIONS[language];

  const activeQuiz: QuizPack = useMemo(
    () => QUIZ_PACKS.find((q) => q.id === activeQuizId) ?? QUIZ_PACKS[0],
    [activeQuizId]
  );
  const currentQuestion = activeQuiz.questions[questionIndex];

  const awarenessSummary = useMemo(() => {
    const baseline = quizScores['baseline-awareness'];
    const post = quizScores['post-learning-check'];
    const points =
      Object.values(quizScores).reduce((sum, s) => sum + s * 20, 0) +
      earnedBadgeIds.length * 30;
    const levelLabel =
      points >= 300
        ? 'Community Advocate'
        : points >= 180
          ? 'Mindful Explorer'
          : points >= 80
            ? 'Curious Learner'
            : 'Getting Started';

    const improvement =
      baseline !== undefined && post !== undefined ? (post - baseline) * 20 : null;

    return { baseline, post, points, levelLabel, improvement };
  }, [quizScores, earnedBadgeIds]);

  const startQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
    setQuestionIndex(0);
    setSelectedOption(null);
    setSessionAnswers({});
    setIsFinished(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    setSessionAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  };

  const handleNextQuestion = () => {
    if (questionIndex + 1 < activeQuiz.questions.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      const finalScore = activeQuiz.questions.reduce(
        (sum, q) => sum + (sessionAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      setIsFinished(true);
      onQuizCompleted(
        activeQuiz.id,
        activeQuiz.assessmentType,
        finalScore,
        activeQuiz.questions.length,
        activeQuiz.badgeId
      );
    }
  };

  const sessionScore = activeQuiz.questions.reduce(
    (sum, q) => sum + (sessionAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <section id="quiz-badges" aria-labelledby="quiz-badges-heading" className="scroll-mt-20">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#52796F]">
            Feature 05 · Pre &amp; Post Awareness Measurement
          </p>
          <h2
            id="quiz-badges-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
          >
            {copy.quizTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
            {copy.quizDesc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 tabular-nums">
          <div>
            <span className="text-xs text-[#5B6860] block">Level &amp; Points</span>
            <span className="text-base font-bold text-[#1B4332]">
              {awarenessSummary.levelLabel} · {awarenessSummary.points} pts
            </span>
          </div>
          <div>
            <span className="text-xs text-[#5B6860] block">Attempts</span>
            <span className="text-base font-bold text-[#1C2822]">{totalAttempts} completed</span>
          </div>
        </div>
      </div>

      {/* Baseline vs Post-Learning Comparison Banner */}
      <div className="bg-white border border-[#E3DFD3] rounded-2xl p-4 sm:p-5 mb-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDF3EE] text-[#1B4332] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C2822]">
              Baseline vs Post-Learning Awareness Check
            </h3>
            <p className="text-xs text-[#5B6860] mt-0.5">
              Compare your Baseline Check before exploring the tools with your Post-Learning score afterwards.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm tabular-nums">
          <div>
            <span className="text-[#5B6860] block">Baseline</span>
            <span className="font-bold text-[#1C2822]">
              {awarenessSummary.baseline !== undefined
                ? `${awarenessSummary.baseline}/5 (${awarenessSummary.baseline * 20}%)`
                : 'Not taken yet'}
            </span>
          </div>
          <div>
            <span className="text-[#5B6860] block">Post-Learning</span>
            <span className="font-bold text-[#1B4332]">
              {awarenessSummary.post !== undefined
                ? `${awarenessSummary.post}/5 (${awarenessSummary.post * 20}%)`
                : 'Not taken yet'}
            </span>
          </div>
          {awarenessSummary.improvement !== null && (
            <div>
              <span className="text-[#5B6860] block">Change</span>
              <span className="font-bold text-[#D97706]">
                {awarenessSummary.improvement >= 0 ? `+${awarenessSummary.improvement}%` : `${awarenessSummary.improvement}%`}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quiz Runner */}
        <div className="lg:col-span-7 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div
            className="flex flex-wrap gap-1.5 p-1 bg-[#FAF8F3] border border-[#E5E0D3] rounded-xl mb-6"
            role="tablist"
            aria-label="Choose quiz"
          >
            {QUIZ_PACKS.map((pack) => {
              const active = pack.id === activeQuizId;
              const best = quizScores[pack.id];
              return (
                <button
                  key={pack.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => startQuiz(pack.id)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#1B4332] text-white' : 'text-[#4A5850] hover:text-[#1C2822]'
                  }`}
                >
                  {pack.title}
                  {best !== undefined ? ` (${best}/5)` : ''}
                </button>
              );
            })}
          </div>

          {!isFinished ? (
            <div>
              <div className="flex items-center justify-between text-xs text-[#5B6860] mb-3 tabular-nums">
                <span>
                  Question {questionIndex + 1} of {activeQuiz.questions.length}
                </span>
                <span>{activeQuiz.durationLabel}</span>
              </div>

              <h3 className="font-display text-lg sm:text-xl font-bold text-[#1C2822] leading-snug mb-5">
                {currentQuestion.question}
              </h3>

              <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const isChosen = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const showState = selectedOption !== null;

                  let buttonClasses =
                    'bg-white border-[#E3DFD3] text-[#1C2822] hover:bg-[#FAF8F3] hover:border-[#B8C4BC]';
                  if (showState) {
                    if (isCorrect) {
                      buttonClasses = 'bg-[#EDF3EE] border-[#1B4332] text-[#143324] font-semibold';
                    } else if (isChosen) {
                      buttonClasses = 'bg-[#FFF8EB] border-[#D97706] text-[#92400E]';
                    } else {
                      buttonClasses = 'bg-[#FAF8F3] border-[#E8E4D8] text-[#8A948E]';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={selectedOption !== null}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left px-4 py-3.5 min-h-[52px] rounded-xl border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${buttonClasses}`}
                    >
                      <span>{option}</span>
                      {showState && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-[#1B4332] shrink-0" />
                      )}
                      {showState && isChosen && !isCorrect && (
                        <XCircle className="w-4 h-4 text-[#D97706] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="mt-5 p-4 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm text-[#4A5850] leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 bg-[#1B4332] hover:bg-[#143324] text-white text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {questionIndex + 1 < activeQuiz.questions.length ? 'Next Question' : 'Finish Quiz'}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3]">
              <p className="text-xs font-semibold text-[#52796F]">Awareness Check Complete</p>
              <h3 className="font-display text-2xl font-bold text-[#1C2822] mt-1 tabular-nums">
                {sessionScore} / {activeQuiz.questions.length} ({sessionScore * 20}%)
              </h3>
              <p className="mt-2 text-sm text-[#4A5850] leading-relaxed">
                {activeQuiz.assessmentType === 'baseline'
                  ? 'Baseline recorded! Explore Plate Check, Myth Cards, and Budget Meals, then take the Post-Learning Awareness Check to measure your gain.'
                  : sessionScore >= 4
                    ? 'Great nutrition awareness! Your achievement badge is unlocked.'
                    : 'Nice effort! Review the explanations above or retake anytime to sharpen your score.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => startQuiz(activeQuiz.id)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-white border border-[#D8D3C5] hover:bg-[#FAF8F3] text-[#1C2822] text-sm font-medium rounded-xl cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retake Quiz
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Badges Collection */}
        <div className="lg:col-span-5 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EEEAE0]">
            <div>
              <h3 className="font-display text-base font-bold text-[#1C2822]">
                Achievement Badges
              </h3>
              <p className="text-xs text-[#5B6860]">Unlocked automatically from real milestones</p>
            </div>
            <span className="text-sm font-bold text-[#1B4332] tabular-nums">
              {earnedBadgeIds.length}/{BADGE_DEFINITIONS.length}
            </span>
          </div>

          <div className="mt-3 divide-y divide-[#EEEAE0]">
            {BADGE_DEFINITIONS.map((badge) => {
              const earned = earnedBadgeIds.includes(badge.id);
              return (
                <div key={badge.id} className="py-3.5 flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      earned
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-[#FAF8F3] border border-[#E3DFD3] text-[#8A948E]'
                    }`}
                  >
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          earned ? 'text-[#1C2822]' : 'text-[#5B6860]'
                        }`}
                      >
                        {badge.title}
                      </p>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          earned ? 'text-[#1B4332]' : 'text-[#8A948E]'
                        }`}
                      >
                        {earned ? 'Unlocked' : badge.requirementLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#5B6860] mt-0.5 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
