import React, { useMemo, useState } from 'react';
import { BarChart3, MessageSquareHeart, Send, Star } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMO_IMPACT_METRICS } from '../data/healthData';
import { UI_TRANSLATIONS } from '../data/i18n';
import { CommunityFeedbackItem, LanguageCode } from '../types';

interface CommunityImpactProps {
  language: LanguageCode;
  liveCounts: {
    quizzesCompleted: number;
    mythsCompleted: number;
    plateLogsCount: number;
    habitsCompleted: number;
    baselineScorePct: number | null;
    postScorePct: number | null;
  };
  feedbackList: CommunityFeedbackItem[];
  onSubmitFeedback: (
    authorName: string,
    rating: number,
    category: CommunityFeedbackItem['category'],
    comment: string
  ) => Promise<void> | void;
}

export const CommunityImpact: React.FC<CommunityImpactProps> = ({
  language,
  liveCounts,
  feedbackList,
  onSubmitFeedback,
}) => {
  const [fbName, setFbName] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbCategory, setFbCategory] = useState<CommunityFeedbackItem['category']>('Plate Check');
  const [fbComment, setFbComment] = useState('');
  const [fbError, setFbError] = useState<string | null>(null);
  const [fbSent, setFbSent] = useState(false);

  const copy = UI_TRANSLATIONS[language];

  const aggregated = useMemo(() => {
    return {
      participants: DEMO_IMPACT_METRICS.baselineParticipants + (liveCounts.plateLogsCount > 0 ? 1 : 0),
      quizzes: DEMO_IMPACT_METRICS.baselineQuizzesCompleted + liveCounts.quizzesCompleted,
      myths: DEMO_IMPACT_METRICS.baselineMythsCompleted + liveCounts.mythsCompleted,
      budgetMeals: DEMO_IMPACT_METRICS.baselineBudgetMealsPlanned + liveCounts.plateLogsCount,
      habits: DEMO_IMPACT_METRICS.baselineHabitsLogged + liveCounts.habitsCompleted,
    };
  }, [liveCounts]);

  const awarenessComparisonData = useMemo(() => {
    const items = [
      {
        stage: 'Community Baseline (Demo)',
        scorePct: DEMO_IMPACT_METRICS.baselineAwarenessAvgPct,
      },
      {
        stage: 'Post-Intervention (Demo)',
        scorePct: DEMO_IMPACT_METRICS.postAwarenessAvgPct,
      },
    ];
    if (liveCounts.baselineScorePct !== null) {
      items.push({ stage: 'Your Baseline', scorePct: liveCounts.baselineScorePct });
    }
    if (liveCounts.postScorePct !== null) {
      items.push({ stage: 'Your Post-Quiz', scorePct: liveCounts.postScorePct });
    }
    return items;
  }, [liveCounts.baselineScorePct, liveCounts.postScorePct]);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbError(null);
    const trimmed = fbComment.trim();
    if (trimmed.length < 3) {
      setFbError('Please share a brief comment (at least 3 characters).');
      return;
    }
    await onSubmitFeedback(fbName.trim() || 'Community Member', fbRating, fbCategory, trimmed);
    setFbComment('');
    setFbSent(true);
    setTimeout(() => setFbSent(false), 3000);
  };

  return (
    <section id="community-impact" aria-labelledby="impact-heading" className="scroll-mt-20">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#52796F]">
            Feature 08 · Transparent Public-Health Impact
          </p>
          <h2
            id="impact-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
          >
            {copy.impactTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
            {copy.impactDesc}
          </p>
        </div>
        <span className="text-xs font-medium text-[#5B6860] self-start md:self-auto">
          Includes clearly labeled demonstration baseline + live activity
        </span>
      </div>

      {/* 5 Anonymized Aggregated KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Participating Users (Demo+Live)', value: aggregated.participants },
          { label: 'Quizzes Completed', value: aggregated.quizzes },
          { label: 'Myth Cards Reviewed', value: aggregated.myths },
          { label: 'Meal Plans & Logs', value: aggregated.budgetMeals },
          { label: 'Healthy Habits Logged', value: aggregated.habits },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-[#E3DFD3] rounded-2xl p-4 shadow-xs"
          >
            <span className="text-xs text-[#5B6860] block">{kpi.label}</span>
            <span className="text-2xl font-bold text-[#1B4332] tabular-nums mt-1 block">
              {kpi.value}
            </span>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-6 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-[#1B4332]" />
            <h3 className="font-display text-base font-bold text-[#1C2822]">
              Baseline vs Post-Intervention Awareness (%)
            </h3>
          </div>
          <p className="text-xs text-[#5B6860] mb-4">
            Demonstration cohort benchmark alongside your own recorded Baseline and Post-Learning scores.
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={awarenessComparisonData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEEAE0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#4A5850' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#4A5850' }} />
                <Tooltip formatter={(val) => [`${val}%`, 'Awareness Score']} />
                <Bar dataKey="scorePct" fill="#1B4332" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-[#1C2822] mb-1">
            Weekly Community Engagement (Demonstration Cohort)
          </h3>
          <p className="text-xs text-[#5B6860] mb-4">
            Growth across Plate Checks, Myth Cards, and Budget Meal sessions over four pilot weeks.
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={DEMO_IMPACT_METRICS.weeklyEngagementSeries}
                margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EEEAE0" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#4A5850' }} />
                <YAxis tick={{ fontSize: 11, fill: '#4A5850' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="mythCards"
                  name="Myth Cards"
                  stroke="#52796F"
                  fill="#EDF3EE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="plateChecks"
                  name="Plate Checks"
                  stroke="#1B4332"
                  fill="#D8E8DC"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="budgetPlans"
                  name="Budget Plans"
                  stroke="#D97706"
                  fill="#FEF3C7"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Community Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#EEEAE0]">
            <h3 className="font-display text-base font-bold text-[#1C2822]">
              Community Feedback
            </h3>
            <span className="text-xs text-[#5B6860] tabular-nums">{feedbackList.length} entries</span>
          </div>
          <div className="mt-3 divide-y divide-[#EEEAE0]">
            {feedbackList.slice(0, 5).map((fb) => (
              <div key={fb.id} className="py-3.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5B6860]">
                  <span>
                    <strong className="text-[#1C2822]">{fb.authorName}</strong> · {fb.category} · {fb.createdAtLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#D97706] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {fb.rating}/5
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#4A5850] leading-relaxed">{fb.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2 pb-3 border-b border-[#EEEAE0]">
            <MessageSquareHeart className="w-5 h-5 text-[#1B4332]" />
            <h3 className="font-display text-base font-bold text-[#1C2822]">
              Share App Feedback
            </h3>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="fb-name" className="block text-xs font-semibold text-[#1C2822] mb-1">
                  Name (Optional)
                </label>
                <input
                  id="fb-name"
                  type="text"
                  maxLength={60}
                  value={fbName}
                  onChange={(e) => setFbName(e.target.value)}
                  placeholder="Your name"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
                />
              </div>
              <div>
                <label htmlFor="fb-cat" className="block text-xs font-semibold text-[#1C2822] mb-1">
                  Feature
                </label>
                <select
                  id="fb-cat"
                  value={fbCategory}
                  onChange={(e) => setFbCategory(e.target.value as CommunityFeedbackItem['category'])}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
                >
                  <option value="Plate Check">Plate Check</option>
                  <option value="Budget Meals">Budget Meals</option>
                  <option value="Myth Cards">Myth Cards</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1C2822] mb-1">Rating</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setFbRating(num)}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border tabular-nums cursor-pointer ${
                      fbRating === num
                        ? 'bg-[#1B4332] border-[#1B4332] text-white'
                        : 'bg-[#FAF8F3] border-[#D8D3C5] text-[#4A5850]'
                    }`}
                  >
                    {num} ★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-semibold text-[#1C2822] mb-1">
                Feedback
              </label>
              <textarea
                id="fb-comment"
                rows={3}
                required
                maxLength={400}
                value={fbComment}
                onChange={(e) => setFbComment(e.target.value)}
                placeholder="Tell us what helped you or what local food we should add..."
                className="w-full p-3 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl resize-y"
              />
            </div>

            {fbError && <p className="text-xs text-[#B45309]">{fbError}</p>}

            <button
              type="submit"
              className="w-full min-h-[46px] px-4 py-2 bg-[#1B4332] hover:bg-[#143324] text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Submit Feedback
            </button>

            {fbSent && (
              <p className="text-xs font-medium text-[#1B4332]" role="status">
                Thank you! Your feedback has been recorded.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
