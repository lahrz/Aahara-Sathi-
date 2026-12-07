import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  History,
  Info,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { LOCAL_FOODS } from '../data/healthData';
import { UI_TRANSLATIONS } from '../data/i18n';
import {
  FoodCategory,
  FoodItem,
  LanguageCode,
  PlateLogEntry,
  PlateSelection,
  PortionSize,
} from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { FoodThumb, VisualPlate } from './FoodIllustration';

interface PlateCheckProps {
  language: LanguageCode;
  selections: PlateSelection[];
  mealHistory: PlateLogEntry[];
  customPrices: Record<string, number>;
  onToggleFood: (id: string) => void;
  onChangePortion: (id: string, portion: PortionSize) => void;
  onResetPlate: () => void;
  onSavePlateLog: (entry: Omit<PlateLogEntry, 'id' | 'createdAtLabel'>) => void;
  onBalancedPlateAchieved: () => void;
}

const CATEGORY_TABS: { id: 'all' | FoodCategory; label: string }[] = [
  { id: 'all', label: 'All Foods' },
  { id: 'staples', label: 'Grains & Staples' },
  { id: 'protein', label: 'Dal & Protein' },
  { id: 'greens', label: 'Greens & Veg' },
  { id: 'fruits', label: 'Fruits' },
];

const PORTION_MULTIPLIER: Record<PortionSize, number> = {
  small: 0.75,
  medium: 1.0,
  large: 1.4,
};

export const PlateCheck: React.FC<PlateCheckProps> = ({
  language,
  selections,
  mealHistory,
  customPrices,
  onToggleFood,
  onChangePortion,
  onResetPlate,
  onSavePlateLog,
  onBalancedPlateAchieved,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | FoodCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mealLabel, setMealLabel] = useState('Today’s Lunch');
  const [savedBanner, setSavedBanner] = useState(false);
  const [isSpeakingTip, setIsSpeakingTip] = useState(false);

  const copy = UI_TRANSLATIONS[language];
  const selectedIds = useMemo(() => selections.map((s) => s.foodId), [selections]);

  const selectedEntries = useMemo(() => {
    return selections
      .map((sel) => {
        const food = LOCAL_FOODS.find((f) => f.id === sel.foodId);
        return food ? { food, portion: sel.portion } : null;
      })
      .filter((x): x is { food: FoodItem; portion: PortionSize } => x !== null);
  }, [selections]);

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LOCAL_FOODS.filter((food) => {
      const matchesCat = activeCategory === 'all' || food.category === activeCategory;
      const matchesSearch =
        !q ||
        food.name.toLowerCase().includes(q) ||
        food.localNote.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const analysis = useMemo(() => {
    const totals = selectedEntries.reduce(
      (acc, { food, portion }) => {
        const mult = PORTION_MULTIPLIER[portion];
        const unitPrice = customPrices[food.id] ?? food.approxCostInr;
        return {
          carbs: acc.carbs + food.nutrients.carbs * mult,
          protein: acc.protein + food.nutrients.protein * mult,
          vitamins: acc.vitamins + food.nutrients.vitamins * mult,
          fibre: acc.fibre + food.nutrients.fibre * mult,
          cost: acc.cost + Math.round(unitPrice * mult),
        };
      },
      { carbs: 0, protein: 0, vitamins: 0, fibre: 0, cost: 0 }
    );

    const classify = (val: number) => {
      if (val >= 3) return 'Well Covered';
      if (val >= 1) return 'Moderate';
      return 'Needs Boost';
    };

    const pillars = [
      {
        key: 'carbs',
        name: 'Carbs',
        label: 'Carbohydrates (Energy)',
        score: Math.min(Math.round(totals.carbs * 10) / 10, 6),
        maxScore: 6,
        levelLabel: classify(totals.carbs),
        color: totals.carbs >= 3 ? '#1B4332' : totals.carbs >= 1 ? '#D97706' : '#CBD5E1',
      },
      {
        key: 'protein',
        name: 'Protein',
        label: 'Protein (Repair & Growth)',
        score: Math.min(Math.round(totals.protein * 10) / 10, 6),
        maxScore: 6,
        levelLabel: classify(totals.protein),
        color: totals.protein >= 3 ? '#1B4332' : totals.protein >= 1 ? '#D97706' : '#CBD5E1',
      },
      {
        key: 'fibre',
        name: 'Fibre',
        label: 'Dietary Fibre (Gut Health)',
        score: Math.min(Math.round(totals.fibre * 10) / 10, 6),
        maxScore: 6,
        levelLabel: classify(totals.fibre),
        color: totals.fibre >= 3 ? '#1B4332' : totals.fibre >= 1 ? '#D97706' : '#CBD5E1',
      },
      {
        key: 'vitamins',
        name: 'Vitamins',
        label: 'Vitamins & Minerals',
        score: Math.min(Math.round(totals.vitamins * 10) / 10, 6),
        maxScore: 6,
        levelLabel: classify(totals.vitamins),
        color: totals.vitamins >= 3 ? '#1B4332' : totals.vitamins >= 1 ? '#D97706' : '#CBD5E1',
      },
    ];

    const coveredCount = pillars.filter((p) => p.score >= 2).length;

    const suggestions: string[] = [];
    if (selectedEntries.length === 0) {
      suggestions.push(
        'Select foods you ate today (like ragi mudde, rice, dal, or banana) and choose portion sizes to see your balance.'
      );
    } else {
      if (totals.protein < 2) {
        suggestions.push(
          'Add a katori of dal, sambar, boiled egg, curd, or a handful of roasted groundnuts for steady protein.'
        );
      }
      if (totals.fibre < 2 || totals.vitamins < 2) {
        suggestions.push(
          'Consider adding a seasonal vegetable palya, kosambari, or a fresh guava/banana to boost fibre and micronutrient variety.'
        );
      }
      if (totals.carbs < 2) {
        suggestions.push(
          'Include a local grain such as 1 ragi mudde, 2 whole-wheat chapatis, or vegetable upma for steady energy.'
        );
      }
      if (suggestions.length === 0) {
        suggestions.push(
          'Well-rounded local plate! You have combined grains, protein, fibre, and micronutrients cleanly.'
        );
      }
    }

    const mineralNotes = Array.from(
      new Set(selectedEntries.map((e) => e.food.mineralHighlight))
    ).slice(0, 4);

    return {
      pillars,
      coveredCount,
      estimatedCost: totals.cost,
      suggestions: suggestions.slice(0, 2),
      mineralNotes,
    };
  }, [selectedEntries, customPrices]);

  useEffect(() => {
    if (analysis.coveredCount === 4 && selectedEntries.length >= 3) {
      onBalancedPlateAchieved();
    }
  }, [analysis.coveredCount, selectedEntries.length, onBalancedPlateAchieved]);

  const handleSaveLog = () => {
    if (selectedEntries.length === 0) return;
    const todayKey = new Date().toISOString().slice(0, 10);
    onSavePlateLog({
      dateKey: todayKey,
      mealLabel: mealLabel.trim() || 'Daily Meal',
      items: selectedEntries.map((e) => ({ name: e.food.name, portion: e.portion })),
      estimatedCostInr: analysis.estimatedCost,
      carbsScore: analysis.pillars[0].score,
      proteinScore: analysis.pillars[1].score,
      fibreScore: analysis.pillars[2].score,
      vitaminsScore: analysis.pillars[3].score,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleSpeakTip = () => {
    if (isSpeakingTip) {
      stopSpeaking();
      setIsSpeakingTip(false);
      return;
    }
    const text = `Plate summary: ${selectedEntries.length} items selected. ${analysis.suggestions.join(' ')}`;
    speakText(
      text,
      language,
      () => setIsSpeakingTip(true),
      () => setIsSpeakingTip(false),
      () => setIsSpeakingTip(false)
    );
  };

  return (
    <section id="plate-check" aria-labelledby="plate-check-heading" className="scroll-mt-20">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#52796F]">Feature 01 · Local Meal Insights</p>
          <h2
            id="plate-check-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
          >
            {copy.plateCheckTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
            {copy.plateCheckDesc}
          </p>
        </div>

        {selections.length > 0 && (
          <button
            type="button"
            onClick={onResetPlate}
            className="inline-flex items-center gap-2 self-start sm:self-auto min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C2822] bg-white border border-[#D8D3C5] rounded-xl hover:bg-[#FAF8F3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Clear Plate
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Food Picker + Portion Selector */}
        <div className="lg:col-span-7 bg-white border border-[#E3DFD3] rounded-2xl p-4 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5B6860] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ragi mudde, dosa, rice, dal, curd, banana..."
                aria-label="Search local foods"
                className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm text-[#1C2822] bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white"
              />
            </div>
          </div>

          <div
            className="flex flex-wrap gap-1.5 p-1 bg-[#FAF8F3] border border-[#E5E0D3] rounded-xl mb-5"
            role="tablist"
            aria-label="Food categories"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#4A5850] hover:text-[#1C2822]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredFoods.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#5B6860]">
              No local foods match &ldquo;{searchQuery}&rdquo;. Try another keyword or switch to All Foods.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredFoods.map((food: FoodItem) => {
                const selection = selections.find((s) => s.foodId === food.id);
                const isSelected = Boolean(selection);
                const unitPrice = customPrices[food.id] ?? food.approxCostInr;

                return (
                  <div
                    key={food.id}
                    className={`rounded-xl border transition-colors p-3 ${
                      isSelected
                        ? 'bg-[#EDF3EE] border-[#1B4332]'
                        : 'bg-white border-[#E3DFD3] hover:border-[#B8C4BC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFood(food.id)}
                      aria-pressed={isSelected}
                      className="w-full flex items-center gap-3 text-left min-h-[48px] cursor-pointer"
                    >
                      <div className="shrink-0">
                        <FoodThumb foodId={food.id} category={food.category} size={38} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#1C2822] truncate">
                            {food.name}
                          </span>
                          <span className="text-xs font-medium text-[#5B6860] tabular-nums shrink-0">
                            ~₹{unitPrice}
                          </span>
                        </div>
                        <p className="text-xs text-[#5B6860] truncate mt-0.5">{food.localNote}</p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'bg-[#1B4332] border-[#1B4332] text-white'
                            : 'bg-white border-[#C8C3B5] text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    </button>

                    {isSelected && selection && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#D3DFD5] flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#1B4332]">Portion:</span>
                        <div className="inline-flex gap-1">
                          {(['small', 'medium', 'large'] as PortionSize[]).map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => onChangePortion(food.id, p)}
                              className={`px-2 py-1 text-[11px] font-semibold rounded-md capitalize cursor-pointer ${
                                selection.portion === p
                                  ? 'bg-[#1B4332] text-white'
                                  : 'bg-white text-[#4A5850] border border-[#D8D3C5]'
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Nutritional Breakdown, Chart, Suggestions & History */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEEAE0]">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1C2822]">
                  Approximate Nutritional Balance
                </h3>
                <p className="text-xs text-[#5B6860] mt-0.5 tabular-nums">
                  {selectedEntries.length} items · Est. ~₹{analysis.estimatedCost}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <span className="text-2xl font-bold text-[#1B4332]">{analysis.coveredCount}/4</span>
                <span className="block text-xs text-[#5B6860]">pillars covered</span>
              </div>
            </div>

            <div className="py-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5">
              <VisualPlate
                selectedIds={selectedIds}
                foodColors={LOCAL_FOODS.map((f) => ({
                  id: f.id,
                  name: f.name,
                  colorAccent: f.colorAccent,
                }))}
              />

              <div className="w-full flex-1 h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analysis.pillars}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
                  >
                    <XAxis type="number" domain={[0, 6]} hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={58}
                      tick={{ fontSize: 12, fill: '#1C2822' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [`${val}/6 relative index`, 'Estimate']}
                      contentStyle={{
                        borderRadius: '12px',
                        borderColor: '#E3DFD3',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={16}>
                      {analysis.pillars.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Explicit text labels for accessibility */}
            <div className="grid grid-cols-2 gap-2.5 pb-4 border-b border-[#EEEAE0]">
              {analysis.pillars.map((pillar) => (
                <div key={pillar.key} className="p-2.5 rounded-xl bg-[#FAF8F3] border border-[#E8E4D8]">
                  <span className="text-xs text-[#5B6860] block">{pillar.label}</span>
                  <span className="text-xs font-bold text-[#1C2822]">
                    {pillar.levelLabel} · <span className="tabular-nums">{pillar.score}/6</span>
                  </span>
                </div>
              ))}
            </div>

            {/* Practical Suggestions */}
            <div className="mt-4 p-4 rounded-xl bg-[#EDF3EE] border border-[#CFE0D2]">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Practical Improvement Suggestions</span>
                  </div>
                  {analysis.suggestions.map((tip, idx) => (
                    <p key={idx} className="text-sm text-[#1C2822] leading-relaxed">
                      {tip}
                    </p>
                  ))}
                  {analysis.mineralNotes.length > 0 && (
                    <p className="text-xs text-[#4A5850]">
                      Key nutrients present: {analysis.mineralNotes.join(' · ')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSpeakTip}
                  aria-label={isSpeakingTip ? 'Stop audio' : 'Listen to Plate Check advice'}
                  className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border shrink-0 cursor-pointer ${
                    isSpeakingTip
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-[#1B4332] border-[#CFE0D2] hover:bg-[#FAF8F3]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Save Meal to History */}
            <div className="mt-4 pt-4 border-t border-[#EEEAE0] flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={50}
                value={mealLabel}
                onChange={(e) => setMealLabel(e.target.value)}
                aria-label="Meal label"
                placeholder="e.g., Today's Lunch"
                className="flex-1 min-h-[44px] px-3 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              />
              <button
                type="button"
                disabled={selectedEntries.length === 0}
                onClick={handleSaveLog}
                className="min-h-[44px] px-4 py-2 bg-[#1B4332] hover:bg-[#143324] disabled:bg-slate-300 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <BookmarkCheck className="w-4 h-4" />
                {savedBanner ? 'Saved to History' : 'Save Plate Log'}
              </button>
            </div>

            {/* Approximate Values Disclaimer */}
            <div className="mt-4 flex items-start gap-2 text-[11px] text-[#5B6860] leading-relaxed">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#52796F]" />
              <span>
                Approximate educational guide, not laboratory measurements. Exact values vary with household bowl sizes, cooking oil, and recipe preparation.
              </span>
            </div>
          </div>

          {/* Meal History */}
          <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEEAE0]">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#52796F]" />
                <h3 className="text-sm font-bold text-[#1C2822]">Recent Meal History</h3>
              </div>
              <span className="text-xs text-[#5B6860] tabular-nums">{mealHistory.length} saved</span>
            </div>

            {mealHistory.length === 0 ? (
              <p className="mt-3 text-xs text-[#5B6860]">
                No saved meals yet. Save today&apos;s Plate Check above to track your daily variety.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#EEEAE0]">
                {mealHistory.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="py-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1C2822]">
                        {entry.mealLabel} · {entry.dateKey}
                      </span>
                      <span className="text-[#1B4332] font-semibold tabular-nums">
                        ~₹{entry.estimatedCostInr}
                      </span>
                    </div>
                    <p className="text-xs text-[#5B6860] mt-0.5 truncate">
                      {entry.items.map((i) => `${i.name} (${i.portion})`).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
