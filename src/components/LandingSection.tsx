import React from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Bot,
  ChefHat,
  HeartHandshake,
  MessageCircleHeart,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react';
import { LanguageCode, UserProfile } from '../types';
import { UI_TRANSLATIONS } from '../data/i18n';

interface LandingSectionProps {
  language: LanguageCode;
  profile: UserProfile;
  plateCount: number;
  waterGlasses: number;
  waterTarget: number;
  streakDays: number;
  badgesCount: number;
  onNavigate: (sectionId: string) => void;
  onOpenOnboarding: () => void;
}

export const LandingSection: React.FC<LandingSectionProps> = ({
  language,
  profile,
  plateCount,
  waterGlasses,
  waterTarget,
  streakDays,
  badgesCount,
  onNavigate,
  onOpenOnboarding,
}) => {
  const copy = UI_TRANSLATIONS[language];

  const featureCards = [
    {
      id: 'plate-check',
      title: copy.plateCheckTitle,
      desc: copy.plateCheckDesc,
      Icon: Utensils,
    },
    {
      id: 'myths',
      title: copy.mythTitle,
      desc: copy.mythDesc,
      Icon: BookOpenCheck,
    },
    {
      id: 'budget-meals',
      title: copy.budgetTitle,
      desc: copy.budgetDesc,
      Icon: ChefHat,
    },
    {
      id: 'tracker',
      title: copy.trackerTitle,
      desc: copy.trackerDesc,
      Icon: HeartHandshake,
    },
    {
      id: 'quizzes',
      title: copy.quizTitle,
      desc: copy.quizDesc,
      Icon: Award,
    },
    {
      id: 'nutritionist',
      title: copy.askTitle,
      desc: copy.askDesc,
      Icon: MessageCircleHeart,
    },
    {
      id: 'assistant',
      title: copy.aiTitle,
      desc: copy.aiDesc,
      Icon: Bot,
    },
    {
      id: 'impact',
      title: copy.impactTitle,
      desc: copy.impactDesc,
      Icon: BarChart3,
    },
  ];

  return (
    <section id="overview" aria-labelledby="hero-heading" className="space-y-8">
      {/* Main Hero */}
      <div className="bg-white border border-[#E3DFD3] rounded-3xl p-6 sm:p-10 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#1B4332] mb-2">
                {copy.brandName} · {copy.tagline}
              </p>
              <h1
                id="hero-heading"
                className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1C2822] leading-[1.12] text-balance"
              >
                {copy.heroTitle}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#4A5850] leading-relaxed max-w-2xl">
                {copy.heroSubtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('plate-check')}
                  className="min-h-[48px] px-6 py-3 bg-[#1B4332] hover:bg-[#143324] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copy.ctaPlateCheck}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('budget-meals')}
                  className="min-h-[48px] px-5 py-3 bg-[#EDF3EE] hover:bg-[#DFEAE0] text-[#1B4332] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copy.ctaExploreMeals}
                </button>
                <button
                  type="button"
                  onClick={onOpenOnboarding}
                  className="min-h-[48px] px-4 py-3 bg-white border border-[#D8D3C5] hover:bg-[#FAF8F3] text-[#1C2822] text-sm font-medium rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#52796F]" />
                  {profile.onboardingCompleted ? `Preferences (${profile.name || 'Guest'})` : 'Personalize Plan'}
                </button>
              </div>
            </div>

            {/* Live Personal Snapshot Strip */}
            <div className="mt-8 pt-6 border-t border-[#EEEAE0] grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-xs text-[#5B6860] block">Today&apos;s Plate</span>
                <span className="text-xl font-bold text-[#1C2822] tabular-nums">
                  {plateCount} foods
                </span>
              </div>
              <div>
                <span className="text-xs text-[#5B6860] block">Hydration</span>
                <span className="text-xl font-bold text-[#1C2822] tabular-nums">
                  {waterGlasses}/{waterTarget} glasses
                </span>
              </div>
              <div>
                <span className="text-xs text-[#5B6860] block">Habit Streak</span>
                <span className="text-xl font-bold text-[#1C2822] tabular-nums">
                  {streakDays} days
                </span>
              </div>
              <div>
                <span className="text-xs text-[#5B6860] block">Daily Budget</span>
                <span className="text-xl font-bold text-[#1B4332] tabular-nums">
                  ₹{profile.dailyBudgetInr} · {badgesCount} badges
                </span>
              </div>
            </div>
          </div>

          {/* Right Panel: Problem + How It Works */}
          <div className="lg:col-span-4 bg-[#FAF8F3] border border-[#E5E0D3] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B4332]">
                {copy.problemTitle}
              </h2>
              <p className="mt-2 text-sm text-[#4A5850] leading-relaxed">
                {copy.problemDesc}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E5E0D3]">
              <h3 className="text-xs font-semibold text-[#52796F] mb-3">
                {copy.howItWorksTitle}
              </h3>
              <ol className="space-y-2.5 text-sm text-[#1C2822]">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#1B4332] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <span>Pick your local meals &amp; portions to spot nutritional gaps.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#D97706] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <span>Find ₹30–₹100 swaps or cook from ingredients already at home.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#52796F] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    3
                  </span>
                  <span>Learn with audio myth cards, quizzes &amp; verified dietitian Q&amp;A.</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Preview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {featureCards.map(({ id, title, desc, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className="text-left bg-white border border-[#E3DFD3] hover:border-[#52796F] rounded-2xl p-4 sm:p-5 transition-colors flex flex-col justify-between cursor-pointer"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#EDF3EE] text-[#1B4332] flex items-center justify-center mb-3">
                <Icon className="w-4 h-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#1C2822]">{title}</h3>
              <p className="mt-1.5 text-xs text-[#5B6860] leading-relaxed line-clamp-3">{desc}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332]">
              Open page <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
