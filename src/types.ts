export type LanguageCode = 'en' | 'kn' | 'hi';

export type AgeGroup = 'child_teen' | 'young_adult' | 'adult' | 'older_adult';
export type FoodPreference = 'vegetarian' | 'eggetarian' | 'non_vegetarian' | 'vegan';
export type ActivityLevel = 'light' | 'moderate' | 'active';
export type PortionSize = 'small' | 'medium' | 'large';

export interface UserProfile {
  name: string;
  ageGroup: AgeGroup;
  preferredLanguage: LanguageCode;
  foodPreference: FoodPreference;
  dietaryRestrictions: string;
  dailyBudgetInr: number;
  activityLevel: ActivityLevel;
  onboardingCompleted: boolean;
}

export type FoodCategory = 'staples' | 'protein' | 'greens' | 'fruits';

export interface FoodItem {
  id: string;
  name: string;
  localNote: string;
  category: FoodCategory;
  approxCostInr: number;
  servingLabel: string;
  nutrients: {
    carbs: number;
    protein: number;
    vitamins: number;
    fibre: number;
  };
  mineralHighlight: string;
  colorAccent: string;
}

export interface PlateSelection {
  foodId: string;
  portion: PortionSize;
}

export interface PlateLogEntry {
  id: string;
  dateKey: string;
  mealLabel: string;
  items: { name: string; portion: PortionSize }[];
  estimatedCostInr: number;
  carbsScore: number;
  proteinScore: number;
  fibreScore: number;
  vitaminsScore: number;
  createdAtLabel: string;
}

export interface MythTranslation {
  claim: string;
  verdictLabel: string;
  explanation: string;
  whyMisconception: string;
  takeaway: string;
}

export interface MythCard {
  id: string;
  isFact: boolean;
  topic: string;
  isDailyChallenge?: boolean;
  translations: Record<LanguageCode, MythTranslation>;
}

export interface BudgetIngredient {
  item: string;
  costInr: number;
  keyTag: string;
}

export interface BudgetMeal {
  id: string;
  title: string;
  regionNote: string;
  mealType: 'Breakfast' | 'Lunch / Dinner' | 'Snack';
  totalCostInr: number;
  season: 'All-Year' | 'Summer' | 'Monsoon' | 'Winter';
  diet: 'Vegetarian' | 'Eggetarian' | 'Vegan';
  prepMinutes: number;
  highlight: string;
  nutritionSummary: string;
  substitutions: string;
  ingredients: BudgetIngredient[];
  steps: string[];
  linkedFoodIds: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizPack {
  id: string;
  title: string;
  subtitle: string;
  assessmentType: 'baseline' | 'post' | 'topic' | 'weekly';
  durationLabel: string;
  badgeId: string;
  questions: QuizQuestion[];
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
}

export interface WeeklyTip {
  id: string;
  weekLabel: string;
  expertName: string;
  expertRole: string;
  isVerifiedExpert: boolean;
  title: string;
  summary: string;
  actionPoint: string;
}

export interface CommunityQuestion {
  id: string;
  author: string;
  authorUid?: string;
  topic: 'Hostel & Budget' | 'Energy & Focus' | 'Local Foods' | 'Myths';
  question: string;
  status: 'open' | 'answered';
  answer?: string;
  answeredBy?: string;
  answeredRole?: string;
  isVerifiedExpert?: boolean;
  helpfulCount: number;
  createdAtLabel: string;
}

export interface CommunityFeedbackItem {
  id: string;
  authorName: string;
  rating: number;
  category: 'Plate Check' | 'Budget Meals' | 'Myth Cards' | 'General';
  comment: string;
  createdAtLabel: string;
}

export interface ManagedContentItem {
  id: string;
  contentType: 'food_price' | 'weekly_tip' | 'myth_card' | 'quiz_item';
  title: string;
  subtitle?: string;
  body?: string;
  costInr?: number;
  languageCode?: LanguageCode;
  isPublished: boolean;
  updatedAtLabel: string;
}

export interface DailyTrackerState {
  waterGlasses: number;
  waterTarget: number;
  reminderIntervalHrs: number;
  completedHabits: string[];
  streakDays: number;
  weekActivity: boolean[];
  weeklyWater: number[];
  weeklyHabitCounts: number[];
  heightCm: number;
  weightKg: number;
}
