import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Info,
  PlusCircle,
  Search,
  Volume2,
} from 'lucide-react';
import { BUDGET_MEALS } from '../data/healthData';
import { UI_TRANSLATIONS } from '../data/i18n';
import { BudgetMeal, FoodPreference, LanguageCode } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';
import { FoodThumb } from './FoodIllustration';

interface BudgetMealsProps {
  language: LanguageCode;
  defaultBudgetInr: number;
  defaultDiet: FoodPreference;
  customMealCosts: Record<string, number>;
  onAddMealToPlate: (foodIds: string[], mealTitle: string) => void;
}

const COMMON_PANTRY_INGREDIENTS = [
  { tag: 'ragi', label: 'Ragi' },
  { tag: 'dal', label: 'Dal' },
  { tag: 'rice', label: 'Rice' },
  { tag: 'curd', label: 'Curd' },
  { tag: 'banana', label: 'Banana' },
  { tag: 'sprouts', label: 'Sprouts' },
  { tag: 'peanuts', label: 'Peanuts' },
  { tag: 'vegetables', label: 'Vegetables' },
  { tag: 'egg', label: 'Egg' },
  { tag: 'chapati', label: 'Atta / Roti' },
];

export const BudgetMeals: React.FC<BudgetMealsProps> = ({
  language,
  defaultBudgetInr,
  defaultDiet,
  customMealCosts,
  onAddMealToPlate,
}) => {
  const [maxBudgetInr, setMaxBudgetInr] = useState<number>(defaultBudgetInr || 50);
  const [mealTypeFilter, setMealTypeFilter] = useState<'All' | BudgetMeal['mealType']>('All');
  const [dietFilter, setDietFilter] = useState<'All' | BudgetMeal['diet']>(
    defaultDiet === 'vegan' ? 'Vegan' : defaultDiet === 'vegetarian' ? 'Vegetarian' : 'All'
  );
  const [pantryQuery, setPantryQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [expandedMealId, setExpandedMealId] = useState<string | null>(BUDGET_MEALS[0].id);
  const [speakingMealId, setSpeakingMealId] = useState<string | null>(null);
  const [addedMealId, setAddedMealId] = useState<string | null>(null);

  const copy = UI_TRANSLATIONS[language];

  const togglePantryTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const filteredMeals = useMemo(() => {
    const queryWords = pantryQuery
      .toLowerCase()
      .split(/[,\s]+/)
      .map((w) => w.trim())
      .filter(Boolean);
    const activeNeedles = Array.from(new Set([...selectedTags, ...queryWords]));

    return BUDGET_MEALS.map((meal) => {
      const effectiveCost = customMealCosts[meal.id] ?? meal.totalCostInr;
      const matchCount =
        activeNeedles.length === 0
          ? 0
          : activeNeedles.filter((needle) =>
              meal.ingredients.some(
                (ing) =>
                  ing.keyTag.includes(needle) || ing.item.toLowerCase().includes(needle)
              )
            ).length;

      return { meal, effectiveCost, matchCount };
    })
      .filter(({ meal, effectiveCost, matchCount }) => {
        if (effectiveCost > maxBudgetInr) return false;
        if (mealTypeFilter !== 'All' && meal.mealType !== mealTypeFilter) return false;
        if (dietFilter !== 'All') {
          if (dietFilter === 'Vegan' && meal.diet !== 'Vegan') return false;
          if (dietFilter === 'Vegetarian' && meal.diet === 'Eggetarian') return false;
          if (dietFilter === 'Eggetarian' && meal.diet !== 'Eggetarian') return false;
        }
        if (activeNeedles.length > 0 && matchCount === 0) return false;
        return true;
      })
      .sort((a, b) => b.matchCount - a.matchCount || a.effectiveCost - b.effectiveCost);
  }, [maxBudgetInr, mealTypeFilter, dietFilter, pantryQuery, selectedTags, customMealCosts]);

  const handleSpeakRecipe = (meal: BudgetMeal, effectiveCost: number) => {
    if (speakingMealId === meal.id) {
      stopSpeaking();
      setSpeakingMealId(null);
      return;
    }
    const text = `${meal.title}, estimated cost around ${effectiveCost} rupees. ${meal.highlight} Substitutions: ${meal.substitutions}. Steps: ${meal.steps.join(' ')}`;
    speakText(
      text,
      language,
      () => setSpeakingMealId(meal.id),
      () => setSpeakingMealId(null),
      () => setSpeakingMealId(null)
    );
  };

  const handleLogMeal = (meal: BudgetMeal) => {
    onAddMealToPlate(meal.linkedFoodIds, meal.title);
    setAddedMealId(meal.id);
    setTimeout(() => setAddedMealId((prev) => (prev === meal.id ? null : prev)), 2500);
  };

  return (
    <section id="budget-meals" aria-labelledby="budget-meals-heading" className="scroll-mt-20">
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#52796F]">
            Feature 03 · Affordable Local Planning
          </p>
          <h2
            id="budget-meals-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
          >
            {copy.budgetTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
            {copy.budgetDesc}
          </p>
        </div>

        {/* Budget tier + custom budget controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-white border border-[#E3DFD3] rounded-xl" role="group" aria-label="Select budget tier">
            {[30, 50, 75, 100].map((tier) => {
              const active = maxBudgetInr === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setMaxBudgetInr(tier)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg tabular-nums transition-colors cursor-pointer ${
                    active ? 'bg-[#1B4332] text-white' : 'text-[#4A5850] hover:text-[#1C2822]'
                  }`}
                >
                  ₹{tier}
                </button>
              );
            })}
          </div>

          <input
            type="number"
            min={15}
            max={500}
            value={maxBudgetInr}
            onChange={(e) => setMaxBudgetInr(Math.max(15, Number(e.target.value) || 50))}
            aria-label="Custom budget in rupees"
            className="w-24 min-h-[44px] px-3 py-2 text-sm font-semibold bg-white border border-[#D8D3C5] rounded-xl tabular-nums text-[#1C2822]"
          />
        </div>
      </div>

      {/* "What can I make with what I have?" + Meal Type / Diet Filters */}
      <div className="bg-white border border-[#E3DFD3] rounded-2xl p-4 sm:p-5 mb-6 shadow-xs space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-[#5B6860] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={pantryQuery}
              onChange={(e) => setPantryQuery(e.target.value)}
              placeholder="What can I make with what I have? (e.g., ragi, banana, curd, egg...)"
              aria-label="Enter available ingredients"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white"
            />
          </div>

          <div className="lg:col-span-6 flex flex-wrap items-center gap-2 justify-start lg:justify-end">
            <select
              value={mealTypeFilter}
              onChange={(e) => setMealTypeFilter(e.target.value as 'All' | BudgetMeal['mealType'])}
              aria-label="Filter by meal type"
              className="min-h-[44px] px-3 py-2 text-xs sm:text-sm font-medium bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl text-[#1C2822]"
            >
              <option value="All">All Meal Types</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch / Dinner">Lunch / Dinner</option>
              <option value="Snack">Snack</option>
            </select>

            <select
              value={dietFilter}
              onChange={(e) => setDietFilter(e.target.value as 'All' | BudgetMeal['diet'])}
              aria-label="Filter by dietary preference"
              className="min-h-[44px] px-3 py-2 text-xs sm:text-sm font-medium bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl text-[#1C2822]"
            >
              <option value="All">All Preferences</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Eggetarian">Eggetarian</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-[#52796F] mr-1">Ingredients on hand:</span>
          {COMMON_PANTRY_INGREDIENTS.map((item) => {
            const active = selectedTags.includes(item.tag);
            return (
              <button
                key={item.tag}
                type="button"
                onClick={() => togglePantryTag(item.tag)}
                aria-pressed={active}
                className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1B4332] border-[#1B4332] text-white'
                    : 'bg-[#FAF8F3] border-[#E3DFD3] text-[#4A5850] hover:bg-[#EDF3EE]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {(selectedTags.length > 0 || pantryQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedTags([]);
                setPantryQuery('');
              }}
              className="min-h-[36px] px-2.5 text-xs font-semibold text-[#B45309] cursor-pointer"
            >
              Clear ingredients
            </button>
          )}
        </div>
      </div>

      {filteredMeals.length === 0 ? (
        <div className="bg-white border border-[#E3DFD3] rounded-2xl p-8 text-center text-sm text-[#5B6860]">
          No recipes matched under ₹{maxBudgetInr} with those filters. Try raising the budget cap or clearing ingredient filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredMeals.map(({ meal, effectiveCost, matchCount }) => {
            const isExpanded = expandedMealId === meal.id;
            const isSpeaking = speakingMealId === meal.id;
            const justAdded = addedMealId === meal.id;

            return (
              <article
                key={meal.id}
                className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FoodThumb
                        foodId={meal.linkedFoodIds[0] || 'dal'}
                        category="protein"
                        size={42}
                      />
                      <div className="min-w-0">
                        <span className="text-xs text-[#5B6860] block truncate">
                          {meal.mealType} · {meal.season} · {meal.prepMinutes} mins
                          {matchCount > 0 ? ` · ${matchCount} matched` : ''}
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#1C2822] leading-snug">
                          {meal.title}
                        </h3>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <span className="text-lg font-bold text-[#1B4332]">~₹{effectiveCost}</span>
                      <span className="block text-[11px] text-[#5B6860]">est. cost</span>
                    </div>
                  </div>

                  <p className="text-sm text-[#4A5850] leading-relaxed">{meal.highlight}</p>
                  <p className="mt-2 text-xs font-medium text-[#52796F]">
                    {meal.nutritionSummary}
                  </p>

                  {/* Ingredient List */}
                  <div className="mt-4 pt-3 border-t border-[#EEEAE0] space-y-1.5">
                    {meal.ingredients.map((ing) => (
                      <div
                        key={ing.item}
                        className="flex items-center justify-between text-xs sm:text-sm text-[#1C2822]"
                      >
                        <span>{ing.item}</span>
                        <span className="font-medium text-[#5B6860] tabular-nums">
                          ~₹{ing.costInr}
                        </span>
                      </div>
                    ))}
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-3 border-t border-[#EEEAE0] space-y-3">
                      <div>
                        <p className="text-xs font-bold text-[#1C2822] mb-1.5">
                          Preparation Steps
                        </p>
                        <ol className="space-y-1.5 text-xs sm:text-sm text-[#4A5850] list-decimal list-inside">
                          {meal.steps.map((step, i) => (
                            <li key={i} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E8E4D8] text-xs text-[#4A5850]">
                        <span className="font-semibold text-[#1B4332]">Possible substitutions: </span>
                        {meal.substitutions}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#EEEAE0] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedMealId(isExpanded ? null : meal.id)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1C2822] bg-[#FAF8F3] hover:bg-[#EDF3EE] border border-[#E3DFD3] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          Hide Details <ChevronUp className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          Steps &amp; Swaps <ChevronDown className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSpeakRecipe(meal, effectiveCost)}
                      aria-label={isSpeaking ? 'Stop recipe audio' : `Listen to ${meal.title}`}
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#1C2822] border-[#D8D3C5] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLogMeal(meal)}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      justAdded
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-[#EDF3EE] text-[#1B4332] hover:bg-[#DFEAE0]'
                    }`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    {justAdded ? 'Added to Plate' : 'Add to Plate Check'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 text-xs text-[#5B6860]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#52796F]" />
        <span>
          Cost disclaimer: Ingredient figures are illustrative local estimates that vary by town, season, and vendor—verify prices locally or update estimates in the Admin Console.
        </span>
      </div>
    </section>
  );
};
