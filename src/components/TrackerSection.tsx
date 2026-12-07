import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  Droplets,
  Flame,
  HeartHandshake,
  Minus,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { UI_TRANSLATIONS } from '../data/i18n';
import { AgeGroup, DailyTrackerState, LanguageCode } from '../types';

interface TrackerSectionProps {
  language: LanguageCode;
  ageGroup: AgeGroup;
  tracker: DailyTrackerState;
  onUpdateTracker: (updater: (prev: DailyTrackerState) => DailyTrackerState) => void;
}

const DAILY_HABITS = [
  { id: 'eating-fruits', label: 'Ate at least 1 local fruit today' },
  { id: 'including-veg', label: 'Included seasonal vegetables or greens' },
  { id: 'drinking-water', label: 'Drank clean water steadily across the day' },
  { id: 'regular-meals', label: 'Ate regular meals without skipping' },
  { id: 'protein-foods', label: 'Included a protein-rich food (dal, curd, sprouts, egg, peanuts)' },
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const TrackerSection: React.FC<TrackerSectionProps> = ({
  language,
  ageGroup,
  tracker,
  onUpdateTracker,
}) => {
  const [showBmiPanel, setShowBmiPanel] = useState(true);
  const [unitMode, setUnitMode] = useState<'metric' | 'imperial'>('metric');
  const copy = UI_TRANSLATIONS[language];

  const isChildOrTeen = ageGroup === 'child_teen';

  const bmiResult = useMemo(() => {
    const heightM = tracker.heightCm / 100;
    if (heightM <= 0 || tracker.weightKg <= 0) {
      return { value: 0, label: 'Enter values', guidance: '' };
    }
    const raw = tracker.weightKg / (heightM * heightM);
    const rounded = Math.round(raw * 10) / 10;

    if (isChildOrTeen) {
      return {
        value: rounded,
        label: 'Youth Screening Reference',
        guidance:
          'Adult BMI categories do not apply under age 18 because height and body composition change rapidly during growth. Ask a school nurse or pediatrician to review age- and sex-specific growth charts.',
      };
    }

    if (rounded < 18.5) {
      return {
        value: rounded,
        label: 'Adult Screening: Lower Range',
        guidance:
          'BMI is a screening measure, not a diagnosis. Focus gently on regular, nutrient-dense local foods—dal, millets, curd, roasted peanuts, and bananas—for everyday strength.',
      };
    }
    if (rounded < 25) {
      return {
        value: rounded,
        label: 'Adult Screening: General Range',
        guidance:
          'BMI is only a general screening ratio and does not measure muscle, bone, or nutrition quality. Continue enjoying balanced local plates and regular movement.',
      };
    }
    return {
      value: rounded,
      label: 'Adult Screening: Higher Range',
      guidance:
        'BMI is a screening measure, not a diagnosis—it cannot tell muscle from fat. Steady meal timings, extra vegetables, and enjoyable daily walks support overall energy without strict dieting.',
    };
  }, [tracker.heightCm, tracker.weightKg, isChildOrTeen]);

  const feetPart = Math.floor(tracker.heightCm / 30.48);
  const inchesPart = Math.round((tracker.heightCm / 2.54) % 12);

  const todayIdx = (new Date().getDay() + 6) % 7;

  const setWaterCount = (nextWater: number) => {
    onUpdateTracker((prev) => {
      const clamped = Math.max(0, Math.min(16, nextWater));
      const updatedWeek = [...prev.weekActivity];
      const updatedWeeklyWater = [...(prev.weeklyWater ?? [0, 0, 0, 0, 0, 0, 0])];
      updatedWeeklyWater[todayIdx] = clamped;
      if (clamped >= 4 || prev.completedHabits.length >= 2) {
        updatedWeek[todayIdx] = true;
      }
      return {
        ...prev,
        waterGlasses: clamped,
        weekActivity: updatedWeek,
        weeklyWater: updatedWeeklyWater,
      };
    });
  };

  const adjustWater = (delta: number) => {
    setWaterCount(tracker.waterGlasses + delta);
  };

  const toggleHabit = (habitId: string) => {
    onUpdateTracker((prev) => {
      const exists = prev.completedHabits.includes(habitId);
      const nextHabits = exists
        ? prev.completedHabits.filter((h) => h !== habitId)
        : [...prev.completedHabits, habitId];
      const updatedWeek = [...prev.weekActivity];
      const updatedWeeklyHabits = [...(prev.weeklyHabitCounts ?? [0, 0, 0, 0, 0, 0, 0])];
      updatedWeeklyHabits[todayIdx] = nextHabits.length;
      if (nextHabits.length > 0 || prev.waterGlasses >= 4) {
        updatedWeek[todayIdx] = true;
      } else {
        updatedWeek[todayIdx] = false;
      }
      return {
        ...prev,
        completedHabits: nextHabits,
        weekActivity: updatedWeek,
        weeklyHabitCounts: updatedWeeklyHabits,
        streakDays: updatedWeek.filter(Boolean).length,
      };
    });
  };

  const toggleDayCircle = (idx: number) => {
    onUpdateTracker((prev) => {
      const nextWeek = [...prev.weekActivity];
      const nextActive = !nextWeek[idx];
      nextWeek[idx] = nextActive;
      const updatedWeeklyHabits = [...(prev.weeklyHabitCounts ?? [0, 0, 0, 0, 0, 0, 0])];
      if (nextActive && updatedWeeklyHabits[idx] === 0) {
        updatedWeeklyHabits[idx] = idx === todayIdx ? Math.max(1, prev.completedHabits.length) : 2;
      } else if (!nextActive) {
        updatedWeeklyHabits[idx] = 0;
      }
      return {
        ...prev,
        weekActivity: nextWeek,
        weeklyHabitCounts: updatedWeeklyHabits,
        streakDays: nextWeek.filter(Boolean).length,
      };
    });
  };

  const weeklyChartData = useMemo(() => {
    let runningStreak = 0;
    return WEEK_DAYS.map((day, idx) => {
      const isToday = idx === todayIdx;
      const water = isToday
        ? tracker.waterGlasses
        : (tracker.weeklyWater?.[idx] ?? (tracker.weekActivity[idx] ? 6 : 0));
      const habits = isToday
        ? tracker.completedHabits.length
        : (tracker.weeklyHabitCounts?.[idx] ?? (tracker.weekActivity[idx] ? 3 : 0));
      const active = tracker.weekActivity[idx];
      if (active) {
        runningStreak += 1;
      } else {
        runningStreak = 0;
      }
      return {
        day: isToday ? `${day}*` : day,
        fullDay: isToday ? `${day} (Today)` : day,
        water,
        habits,
        consistency: active ? 100 : 0,
        streakRun: runningStreak,
        active,
      };
    });
  }, [
    todayIdx,
    tracker.waterGlasses,
    tracker.weeklyWater,
    tracker.completedHabits.length,
    tracker.weeklyHabitCounts,
    tracker.weekActivity,
  ]);

  const weeklySummary = useMemo(() => {
    const activeDays = tracker.weekActivity.filter(Boolean).length;
    const consistencyPct = Math.round((activeDays / 7) * 100);
    const totalWater = weeklyChartData.reduce((acc, d) => acc + d.water, 0);
    const avgWater = (totalWater / 7).toFixed(1);
    const totalHabits = weeklyChartData.reduce((acc, d) => acc + d.habits, 0);
    const bestStreak = Math.max(0, ...weeklyChartData.map((d) => d.streakRun));
    return { activeDays, consistencyPct, avgWater, totalHabits, bestStreak };
  }, [tracker.weekActivity, weeklyChartData]);

  const dailyHabitPct = Math.round((tracker.completedHabits.length / DAILY_HABITS.length) * 100);

  return (
    <section id="tracker" aria-labelledby="tracker-heading" className="scroll-mt-20">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#52796F]">
          Feature 04 · Supportive Daily Care
        </p>
        <h2
          id="tracker-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
        >
          {copy.trackerTitle}
        </h2>
        <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
          {copy.trackerDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Hydration + Reminders + 5 Core Habits + Weekly Streak */}
        <div className="lg:col-span-7 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EEEAE0]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#E8F4FA] flex items-center justify-center text-[#0369A1]">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#1C2822]">
                    Hydration Check-In
                  </h3>
                  <p className="text-xs text-[#5B6860] tabular-nums">
                    {tracker.waterGlasses} of {tracker.waterTarget} personal reminder cups logged
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustWater(-1)}
                  aria-label="Remove one glass of water"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#D8D3C5] bg-white hover:bg-[#FAF8F3] text-[#1C2822] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-lg font-bold text-[#1C2822] tabular-nums">
                  {tracker.waterGlasses}
                </span>
                <button
                  type="button"
                  onClick={() => adjustWater(1)}
                  aria-label="Add one glass of water"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#1B4332] hover:bg-[#143324] text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Customizable hydration reminder preference */}
            <div className="mt-4 p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E5E0D3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#4A5850]">
                <Bell className="w-4 h-4 text-[#52796F] shrink-0" />
                <span>Gentle sip reminder cadence (adjust anytime; listen to thirst):</span>
              </div>
              <select
                value={tracker.reminderIntervalHrs}
                onChange={(e) =>
                  onUpdateTracker((prev) => ({
                    ...prev,
                    reminderIntervalHrs: Number(e.target.value),
                  }))
                }
                aria-label="Hydration reminder interval"
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-[#D8D3C5] rounded-lg text-[#1C2822]"
              >
                <option value={0}>Reminders Off</option>
                <option value={1}>Every 1 hour</option>
                <option value={2}>Every 2 hours</option>
                <option value={3}>Every 3 hours</option>
              </select>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 my-4">
              {Array.from({ length: tracker.waterTarget }).map((_, idx) => {
                const filled = idx < tracker.waterGlasses;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setWaterCount(filled && tracker.waterGlasses === idx + 1 ? idx : idx + 1)
                    }
                    aria-label={`Log ${idx + 1} glasses of water`}
                    className={`min-h-[46px] rounded-xl border text-xs font-semibold tabular-nums flex flex-col items-center justify-center transition-colors cursor-pointer ${
                      filled
                        ? 'bg-[#E8F4FA] border-[#0369A1] text-[#0C4A6E]'
                        : 'bg-[#FAF8F3] border-[#E3DFD3] text-[#8A948E] hover:border-[#B8C4BC]'
                    }`}
                  >
                    <Droplets className={`w-3.5 h-3.5 mb-0.5 ${filled ? 'text-[#0284C7]' : 'text-[#C8C3B5]'}`} />
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* 5 Core Habits */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-[#1C2822]">
                  Daily Healthy Habits
                </h3>
                <span className="text-xs font-semibold text-[#1B4332] tabular-nums">
                  {dailyHabitPct}% today ({tracker.completedHabits.length}/{DAILY_HABITS.length})
                </span>
              </div>
              <div className="space-y-2">
                {DAILY_HABITS.map((habit) => {
                  const checked = tracker.completedHabits.includes(habit.id);
                  return (
                    <button
                      key={habit.id}
                      type="button"
                      onClick={() => toggleHabit(habit.id)}
                      aria-pressed={checked}
                      className={`w-full text-left px-4 py-3 min-h-[48px] rounded-xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#EDF3EE] border-[#1B4332] text-[#1C2822]'
                          : 'bg-white border-[#E3DFD3] text-[#4A5850] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <span className="text-sm font-medium">{habit.label}</span>
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                          checked
                            ? 'bg-[#1B4332] border-[#1B4332] text-white'
                            : 'bg-white border-[#C8C3B5] text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#EEEAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Flame className="w-5 h-5 text-[#D97706] shrink-0" />
              <div>
                <p className="text-sm font-bold text-[#1C2822] tabular-nums">
                  {tracker.weekActivity.filter(Boolean).length}-Day Weekly Streak
                </p>
                <p className="text-xs text-[#5B6860]">
                  Missing a day never erases what you learned—pick up calmly anytime.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {WEEK_DAYS.map((day, idx) => {
                const active = tracker.weekActivity[idx];
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDayCircle(idx)}
                    aria-pressed={active}
                    className={`min-h-[44px] w-10 rounded-xl text-xs font-semibold flex items-center justify-center border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] border-[#1B4332] text-white'
                        : 'bg-[#FAF8F3] border-[#D8D3C5] text-[#5B6860] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    {day[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Optional Non-Judgmental BMI Screening */}
        <div className="lg:col-span-5 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EEEAE0]">
              <div className="flex items-center gap-2.5">
                <HeartHandshake className="w-5 h-5 text-[#1B4332]" />
                <h3 className="font-display text-base font-bold text-[#1C2822]">
                  Optional BMI Screening
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowBmiPanel((s) => !s)}
                className="min-h-[38px] px-3 py-1 text-xs font-medium text-[#52796F] bg-[#FAF8F3] border border-[#E3DFD3] rounded-lg cursor-pointer"
              >
                {showBmiPanel ? 'Hide BMI' : 'Show BMI'}
              </button>
            </div>

            {showBmiPanel ? (
              <>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#5B6860]">
                    Age profile: <strong className="text-[#1C2822]">{isChildOrTeen ? 'Under 18 (Youth)' : 'Adult'}</strong>
                  </span>
                  <div className="inline-flex p-1 bg-[#FAF8F3] border border-[#E3DFD3] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setUnitMode('metric')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        unitMode === 'metric' ? 'bg-white text-[#1C2822] shadow-xs' : 'text-[#5B6860]'
                      }`}
                    >
                      cm / kg
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnitMode('imperial')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        unitMode === 'imperial' ? 'bg-white text-[#1C2822] shadow-xs' : 'text-[#5B6860]'
                      }`}
                    >
                      ft / kg
                    </button>
                  </div>
                </div>

                <div className="space-y-5 mt-5">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <label htmlFor="bmi-height" className="font-medium text-[#1C2822]">
                        Height (Optional)
                      </label>
                      <span className="font-semibold text-[#1B4332] tabular-nums">
                        {unitMode === 'metric'
                          ? `${tracker.heightCm} cm`
                          : `${feetPart} ft ${inchesPart} in`}
                      </span>
                    </div>
                    <input
                      id="bmi-height"
                      type="range"
                      min={110}
                      max={210}
                      value={tracker.heightCm}
                      onChange={(e) =>
                        onUpdateTracker((prev) => ({
                          ...prev,
                          heightCm: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#1B4332] h-2 bg-[#E3DFD3] rounded-lg cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <label htmlFor="bmi-weight" className="font-medium text-[#1C2822]">
                        Weight (Optional)
                      </label>
                      <span className="font-semibold text-[#1B4332] tabular-nums">
                        {tracker.weightKg} kg
                      </span>
                    </div>
                    <input
                      id="bmi-weight"
                      type="range"
                      min={25}
                      max={140}
                      value={tracker.weightKg}
                      onChange={(e) =>
                        onUpdateTracker((prev) => ({
                          ...prev,
                          weightKg: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#1B4332] h-2 bg-[#E3DFD3] rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div className="mt-6 p-5 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3]">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#5B6860] block">Screening BMI</span>
                      <span className="text-3xl font-bold text-[#1C2822] tabular-nums">
                        {bmiResult.value.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-[#1B4332] text-right">
                      {bmiResult.label}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-[#4A5850] leading-relaxed">
                    {bmiResult.guidance}
                  </p>
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-sm text-[#5B6860]">
                BMI entry is optional and currently hidden. Focus on daily nourishment, hydration, and rest—or click &ldquo;Show BMI&rdquo; anytime.
              </div>
            )}
          </div>

          <p className="mt-5 pt-4 border-t border-[#EEEAE0] text-xs text-[#5B6860] leading-relaxed">
            Aahara Saathi never prescribes medical diets or targets. Consult a doctor or registered dietitian for individualized clinical guidance.
          </p>
        </div>
      </div>

      {/* Recharts Weekly Hydration & Habit Streak Trends */}
      <div className="mt-6 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 border-b border-[#EEEAE0]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDF3EE] flex items-center justify-center text-[#1B4332] shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#1C2822]">
                Weekly Hydration &amp; Habit Streak Trends
              </h3>
              <p className="text-xs text-[#5B6860] mt-0.5">
                Today (*{WEEK_DAYS[todayIdx]}) updates live as you log water cups, habits, or streak days above.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5850] tabular-nums">
            <span>
              <strong className="text-[#1B4332]">{weeklySummary.activeDays}/7</strong> active days
            </span>
            <span>·</span>
            <span>
              <strong className="text-[#0369A1]">{weeklySummary.avgWater}</strong> avg cups/day
            </span>
            <span>·</span>
            <span>
              <strong className="text-[#D97706]">{weeklySummary.bestStreak}-day</strong> best streak run
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
          {/* Hydration Trend Area Chart */}
          <div className="bg-[#FAF8F3] border border-[#E5E0D3] rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="font-display text-sm font-bold text-[#1C2822]">
                7-Day Hydration Trend (Cups Logged)
              </h4>
              <span className="text-xs font-medium text-[#0369A1] tabular-nums">
                Target: {tracker.waterTarget} cups
              </span>
            </div>
            <p className="text-xs text-[#5B6860] mb-4">
              Tracks daily water cups against your steady hydration reminder target.
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyChartData} margin={{ top: 10, right: 12, left: -20, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D3" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#4A5850' }} />
                  <YAxis domain={[0, Math.max(10, tracker.waterTarget + 2)]} tick={{ fontSize: 11, fill: '#4A5850' }} />
                  <Tooltip
                    formatter={(value) => [`${value} cups`, 'Hydration']}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullDay ? String(payload[0].payload.fullDay) : ''
                    }
                  />
                  <ReferenceLine
                    y={tracker.waterTarget}
                    stroke="#1B4332"
                    strokeDasharray="4 4"
                    label={{
                      value: `Target (${tracker.waterTarget})`,
                      position: 'insideTopRight',
                      fill: '#1B4332',
                      fontSize: 10,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="water"
                    stroke="#0284C7"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0284C7', strokeWidth: 2, stroke: '#FFFFFF' }}
                    activeDot={{ r: 6, fill: '#0369A1' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weekly Habit Consistency BarChart (visualizing weekActivity boolean array) */}
          <div className="bg-[#FAF8F3] border border-[#E5E0D3] rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="font-display text-sm font-bold text-[#1C2822]">
                7-Day Habit Consistency
              </h4>
              <span className="text-xs font-medium text-[#1B4332] tabular-nums">
                {weeklySummary.consistencyPct}% ({weeklySummary.activeDays}/7 days)
              </span>
            </div>
            <p className="text-xs text-[#5B6860] mb-4">
              Visualizes your daily habit consistency over the past 7 days based on your Mon–Sun check-ins.
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData} margin={{ top: 10, right: 12, left: -16, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#4A5850' }} />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 100]}
                    tickFormatter={(val) => (val === 100 ? 'Met' : 'Rest')}
                    tick={{ fontSize: 11, fill: '#4A5850' }}
                  />
                  <Tooltip
                    formatter={(_, __, item) => {
                      const entry = item?.payload as { active?: boolean; habits?: number } | undefined;
                      if (!entry) return ['', 'Status'];
                      return [
                        entry.active
                          ? `Consistent (${entry.habits ?? 0} habits logged)`
                          : 'Not logged yet',
                        'Daily Habit Goal',
                      ];
                    }}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullDay ? String(payload[0].payload.fullDay) : ''
                    }
                  />
                  <Bar
                    dataKey="consistency"
                    barSize={28}
                    radius={[8, 8, 0, 0]}
                    background={{ fill: '#EAE5D8', radius: 8 }}
                  >
                    {weeklyChartData.map((entry) => (
                      <Cell
                        key={entry.day}
                        fill={entry.active ? '#1B4332' : '#D8D3C5'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
