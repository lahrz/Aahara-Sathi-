import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Bot,
  ChefHat,
  Droplets,
  Home,
  IndianRupee,
  LayoutGrid,
  LogOut,
  MessageCircleHeart,
  ShieldCheck,
  Utensils,
  X,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AiAssistant } from './components/AiAssistant';
import { AskNutritionist } from './components/AskNutritionist';
import { BudgetMeals } from './components/BudgetMeals';
import { CommunityImpact } from './components/CommunityImpact';
import { LandingSection } from './components/LandingSection';
import { MythCards } from './components/MythCards';
import { OnboardingModal } from './components/OnboardingModal';
import { PlateCheck } from './components/PlateCheck';
import { QuizAndBadges } from './components/QuizAndBadges';
import { TrackerSection } from './components/TrackerSection';
import {
  INITIAL_FEEDBACK,
  INITIAL_QUESTIONS,
  LOCAL_FOODS,
  WEEKLY_TIPS,
} from './data/healthData';
import { UI_TRANSLATIONS } from './data/i18n';
import {
  addDoc,
  checkIsAdmin,
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  handleFirestoreError,
  limit,
  OperationType,
  query,
  serverTimestamp,
  setDoc,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  testConnection,
  updateDoc,
  where,
} from './lib/firebase';
import {
  CommunityFeedbackItem,
  CommunityQuestion,
  DailyTrackerState,
  LanguageCode,
  ManagedContentItem,
  PlateLogEntry,
  PlateSelection,
  PortionSize,
  QuizPack,
  UserProfile,
  WeeklyTip,
} from './types';

const STORAGE_KEY = 'aahara_saathi_state_v2';

export type PageId =
  | 'overview'
  | 'plate-check'
  | 'myths'
  | 'budget-meals'
  | 'tracker'
  | 'quizzes'
  | 'nutritionist'
  | 'assistant'
  | 'impact'
  | 'admin';

const PAGE_PATHS: Record<PageId, string> = {
  overview: '/',
  'plate-check': '/plate-check',
  myths: '/myths',
  'budget-meals': '/budget-meals',
  tracker: '/tracker',
  quizzes: '/quizzes',
  nutritionist: '/nutritionist',
  assistant: '/assistant',
  impact: '/impact',
  admin: '/admin',
};

function getPageFromPathname(pathname: string): PageId {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = (Object.entries(PAGE_PATHS) as [PageId, string][]).find(
    ([, path]) => path === normalized
  );
  return match ? match[0] : 'overview';
}

interface LocalPersistedState {
  profile: UserProfile;
  selections: PlateSelection[];
  mealHistory: PlateLogEntry[];
  reviewedMythIds: string[];
  tracker: DailyTrackerState;
  quizScores: Record<string, number>;
  totalQuizAttempts: number;
  earnedBadgeIds: string[];
  upvotedIds: string[];
}

const DEFAULT_STATE: LocalPersistedState = {
  profile: {
    name: '',
    ageGroup: 'young_adult',
    preferredLanguage: 'en',
    foodPreference: 'vegetarian',
    dietaryRestrictions: '',
    dailyBudgetInr: 50,
    activityLevel: 'moderate',
    onboardingCompleted: false,
  },
  selections: [
    { foodId: 'ragi-mudde', portion: 'medium' },
    { foodId: 'dal', portion: 'medium' },
    { foodId: 'banana', portion: 'medium' },
  ],
  mealHistory: [],
  reviewedMythIds: [],
  tracker: {
    waterGlasses: 4,
    waterTarget: 8,
    reminderIntervalHrs: 2,
    completedHabits: ['eating-fruits'],
    streakDays: 3,
    weekActivity: [true, true, true, false, false, false, false],
    weeklyWater: [6, 7, 5, 4, 3, 5, 4],
    weeklyHabitCounts: [4, 5, 3, 1, 0, 0, 0],
    heightCm: 165,
    weightKg: 58,
  },
  quizScores: {},
  totalQuizAttempts: 0,
  earnedBadgeIds: [],
  upvotedIds: [],
};

function loadLocalState(): LocalPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalPersistedState>;
    const parsedTracker = parsed.tracker;
    const safeTracker: DailyTrackerState = parsedTracker
      ? {
          ...DEFAULT_STATE.tracker,
          ...parsedTracker,
          weekActivity:
            Array.isArray(parsedTracker.weekActivity) && parsedTracker.weekActivity.length === 7
              ? parsedTracker.weekActivity
              : DEFAULT_STATE.tracker.weekActivity,
          weeklyWater:
            Array.isArray(parsedTracker.weeklyWater) && parsedTracker.weeklyWater.length === 7
              ? parsedTracker.weeklyWater
              : DEFAULT_STATE.tracker.weeklyWater,
          weeklyHabitCounts:
            Array.isArray(parsedTracker.weeklyHabitCounts) &&
            parsedTracker.weeklyHabitCounts.length === 7
              ? parsedTracker.weeklyHabitCounts
              : DEFAULT_STATE.tracker.weeklyHabitCounts,
        }
      : DEFAULT_STATE.tracker;

    return {
      profile: parsed.profile
        ? { ...DEFAULT_STATE.profile, ...parsed.profile }
        : DEFAULT_STATE.profile,
      selections: Array.isArray(parsed.selections)
        ? parsed.selections
        : DEFAULT_STATE.selections,
      mealHistory: Array.isArray(parsed.mealHistory)
        ? parsed.mealHistory
        : DEFAULT_STATE.mealHistory,
      reviewedMythIds: Array.isArray(parsed.reviewedMythIds)
        ? parsed.reviewedMythIds
        : DEFAULT_STATE.reviewedMythIds,
      tracker: safeTracker,
      quizScores: parsed.quizScores ?? DEFAULT_STATE.quizScores,
      totalQuizAttempts:
        typeof parsed.totalQuizAttempts === 'number'
          ? parsed.totalQuizAttempts
          : DEFAULT_STATE.totalQuizAttempts,
      earnedBadgeIds: Array.isArray(parsed.earnedBadgeIds)
        ? parsed.earnedBadgeIds
        : DEFAULT_STATE.earnedBadgeIds,
      upvotedIds: Array.isArray(parsed.upvotedIds)
        ? parsed.upvotedIds
        : DEFAULT_STATE.upvotedIds,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<LocalPersistedState>(loadLocalState);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    getPageFromPathname(window.location.pathname)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToPlateNotice, setAddedToPlateNotice] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<CommunityQuestion[]>(INITIAL_QUESTIONS);
  const [feedbackList, setFeedbackList] = useState<CommunityFeedbackItem[]>(INITIAL_FEEDBACK);
  const [customPrices, setCustomPrices] = useState<Record<string, number>>({});
  const [managedItems, setManagedItems] = useState<ManagedContentItem[]>([]);

  const language = state.profile.preferredLanguage;
  const copy = UI_TRANSLATIONS[language];

  // Persist local guest & draft state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  // Startup connection validation + public community reads
  useEffect(() => {
    testConnection();

    const loadPublicData = async () => {
      try {
        const qSnap = await getDocs(
          query(
            collection(db, 'communityQuestions'),
            where('isPublished', '==', true),
            limit(30)
          )
        );
        if (!qSnap.empty) {
          const firestoreQs: CommunityQuestion[] = qSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              author: String(data.authorName || 'Student Member'),
              authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
              topic: (data.topic as CommunityQuestion['topic']) || 'Local Foods',
              question: String(data.question || ''),
              status: data.status === 'answered' ? 'answered' : 'open',
              answer: typeof data.answer === 'string' ? data.answer : undefined,
              answeredBy: typeof data.answeredBy === 'string' ? data.answeredBy : undefined,
              answeredRole: typeof data.answeredRole === 'string' ? data.answeredRole : undefined,
              isVerifiedExpert: Boolean(data.isVerifiedExpert),
              helpfulCount: typeof data.helpfulCount === 'number' ? data.helpfulCount : 1,
              createdAtLabel: 'Community post',
            };
          });
          setQuestions([...firestoreQs, ...INITIAL_QUESTIONS]);
        }
      } catch (err) {
        console.warn('Public questions fallback to starter items:', err);
      }

      try {
        const fbSnap = await getDocs(
          query(
            collection(db, 'communityFeedback'),
            where('isPublic', '==', true),
            limit(20)
          )
        );
        if (!fbSnap.empty) {
          const firestoreFb: CommunityFeedbackItem[] = fbSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              authorName: String(data.authorName || 'Community Member'),
              rating: typeof data.rating === 'number' ? data.rating : 5,
              category: (data.category as CommunityFeedbackItem['category']) || 'General',
              comment: String(data.comment || ''),
              createdAtLabel: 'Verified submission',
            };
          });
          setFeedbackList([...firestoreFb, ...INITIAL_FEEDBACK]);
        }
      } catch (err) {
        console.warn('Public feedback fallback to demo items:', err);
      }

      try {
        const cmsSnap = await getDocs(
          query(
            collection(db, 'managedContent'),
            where('isPublished', '==', true),
            limit(50)
          )
        );
        if (!cmsSnap.empty) {
          const prices: Record<string, number> = {};
          const items: ManagedContentItem[] = [];
          cmsSnap.docs.forEach((d) => {
            const data = d.data();
            if (data.contentType === 'food_price' && typeof data.costInr === 'number') {
              prices[d.id.replace(/^price_/, '')] = data.costInr;
            } else {
              items.push({
                id: d.id,
                contentType: data.contentType,
                title: String(data.title || ''),
                subtitle: typeof data.subtitle === 'string' ? data.subtitle : undefined,
                body: typeof data.body === 'string' ? data.body : undefined,
                languageCode: data.languageCode,
                isPublished: Boolean(data.isPublished),
                updatedAtLabel: 'Published',
              });
            }
          });
          setCustomPrices(prices);
          setManagedItems(items);
        }
      } catch (err) {
        console.warn('Managed content fallback:', err);
      }
    };

    loadPublicData();
  }, []);

  // Firebase Auth listener + load signed-in user's profile & logs
  useEffect(() => {
    const unsubscribe = subscribeAuth(async (user) => {
      setCurrentUser(user);
      setAuthLoading(false);

      if (!user) {
        setIsAdmin(false);
        return;
      }

      const adminFlag = await checkIsAdmin(user);
      setIsAdmin(adminFlag);

      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        if (userSnap.exists()) {
          const d = userSnap.data();
          setState((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              name: typeof d.displayName === 'string' ? d.displayName : prev.profile.name,
              ageGroup: d.ageGroup || prev.profile.ageGroup,
              preferredLanguage: d.preferredLanguage || prev.profile.preferredLanguage,
              foodPreference: d.foodPreference || prev.profile.foodPreference,
              dietaryRestrictions:
                typeof d.dietaryRestrictions === 'string'
                  ? d.dietaryRestrictions
                  : prev.profile.dietaryRestrictions,
              dailyBudgetInr:
                typeof d.dailyBudgetInr === 'number'
                  ? d.dailyBudgetInr
                  : prev.profile.dailyBudgetInr,
              activityLevel: d.activityLevel || prev.profile.activityLevel,
              onboardingCompleted: true,
            },
          }));
        }

        const platesSnap = await getDocs(
          query(
            collection(db, 'users', user.uid, 'plateLogs'),
            where('userId', '==', user.uid),
            limit(15)
          )
        );
        if (!platesSnap.empty) {
          const logs: PlateLogEntry[] = platesSnap.docs.map((p) => {
            const d = p.data();
            return {
              id: p.id,
              dateKey: String(d.dateKey || ''),
              mealLabel: String(d.mealLabel || 'Saved Meal'),
              items: Array.isArray(d.foodNames)
                ? d.foodNames.map((n: unknown) => ({ name: String(n), portion: 'medium' as PortionSize }))
                : [],
              estimatedCostInr: Number(d.estimatedCostInr || 0),
              carbsScore: Number(d.carbsScore || 0),
              proteinScore: Number(d.proteinScore || 0),
              fibreScore: Number(d.fibreScore || 0),
              vitaminsScore: Number(d.vitaminsScore || 0),
              createdAtLabel: String(d.dateKey || ''),
            };
          });
          setState((prev) => ({ ...prev, mealHistory: logs }));
        }
      } catch (err) {
        console.warn('Could not sync private user profile:', err);
      }
    });

    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in popup was closed or blocked. You can continue using Aahara Saathi as a guest.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setIsAdmin(false);
  };

  const grantBadge = useCallback((badgeId: string) => {
    setState((prev) => {
      if (prev.earnedBadgeIds.includes(badgeId)) return prev;
      return { ...prev, earnedBadgeIds: [...prev.earnedBadgeIds, badgeId] };
    });
  }, []);

  const handleSaveProfile = async (nextProfile: UserProfile) => {
    setState((prev) => ({ ...prev, profile: nextProfile }));

    if (currentUser && currentUser.emailVerified) {
      const path = `users/${currentUser.uid}`;
      try {
        await setDoc(doc(db, 'users', currentUser.uid), {
          uid: currentUser.uid,
          displayName: nextProfile.name || currentUser.displayName || 'Community Member',
          ageGroup: nextProfile.ageGroup,
          preferredLanguage: nextProfile.preferredLanguage,
          foodPreference: nextProfile.foodPreference,
          dietaryRestrictions: nextProfile.dietaryRestrictions.slice(0, 200),
          dailyBudgetInr: nextProfile.dailyBudgetInr,
          activityLevel: nextProfile.activityLevel,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const handleToggleFood = (foodId: string) => {
    setState((prev) => {
      const exists = prev.selections.some((s) => s.foodId === foodId);
      const next = exists
        ? prev.selections.filter((s) => s.foodId !== foodId)
        : [...prev.selections, { foodId, portion: 'medium' as PortionSize }];
      return { ...prev, selections: next };
    });
  };

  const handleChangePortion = (foodId: string, portion: PortionSize) => {
    setState((prev) => ({
      ...prev,
      selections: prev.selections.map((s) => (s.foodId === foodId ? { ...s, portion } : s)),
    }));
  };

  const handleSavePlateLog = async (entry: Omit<PlateLogEntry, 'id' | 'createdAtLabel'>) => {
    const localId = `plate_${Date.now()}`;
    const newEntry: PlateLogEntry = {
      ...entry,
      id: localId,
      createdAtLabel: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      mealHistory: [newEntry, ...prev.mealHistory].slice(0, 20),
    }));

    if (currentUser && currentUser.emailVerified) {
      const path = `users/${currentUser.uid}/plateLogs/${localId}`;
      try {
        await setDoc(doc(db, 'users', currentUser.uid, 'plateLogs', localId), {
          userId: currentUser.uid,
          dateKey: entry.dateKey,
          mealLabel: entry.mealLabel.slice(0, 60),
          foodNames: entry.items.map((i) => `${i.name} (${i.portion})`).slice(0, 20),
          estimatedCostInr: entry.estimatedCostInr,
          carbsScore: entry.carbsScore,
          proteinScore: entry.proteinScore,
          fibreScore: entry.fibreScore,
          vitaminsScore: entry.vitaminsScore,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const handleAddMealToPlate = (foodIds: string[]) => {
    setState((prev) => {
      const existingIds = prev.selections.map((s) => s.foodId);
      const additions = foodIds
        .filter((id) => !existingIds.includes(id))
        .map((foodId) => ({ foodId, portion: 'medium' as PortionSize }));
      return { ...prev, selections: [...prev.selections, ...additions] };
    });
    setAddedToPlateNotice(true);
  };

  const handleMythCardReviewed = (cardId: string) => {
    setState((prev) => {
      if (prev.reviewedMythIds.includes(cardId)) return prev;
      const nextReviewed = [...prev.reviewedMythIds, cardId];
      const nextBadges =
        nextReviewed.length >= 3 && !prev.earnedBadgeIds.includes('myth-buster')
          ? [...prev.earnedBadgeIds, 'myth-buster']
          : prev.earnedBadgeIds;
      return {
        ...prev,
        reviewedMythIds: nextReviewed,
        earnedBadgeIds: nextBadges,
      };
    });
  };

  const handleUpdateTracker = (updater: (prev: DailyTrackerState) => DailyTrackerState) => {
    setState((prev) => {
      const nextTracker = updater(prev.tracker);
      const unlockHabitBadge =
        (nextTracker.completedHabits.length >= 3 || nextTracker.waterGlasses >= 5) &&
        !prev.earnedBadgeIds.includes('healthy-habits-champion');
      const nextBadges = unlockHabitBadge
        ? [...prev.earnedBadgeIds, 'healthy-habits-champion']
        : prev.earnedBadgeIds;

      return {
        ...prev,
        tracker: nextTracker,
        earnedBadgeIds: nextBadges,
      };
    });
  };

  const handleQuizCompleted = async (
    quizId: string,
    assessmentType: QuizPack['assessmentType'],
    score: number,
    totalQuestions: number,
    badgeId: string
  ) => {
    setState((prev) => {
      const prevBest = prev.quizScores[quizId] ?? 0;
      const nextScores = { ...prev.quizScores, [quizId]: Math.max(prevBest, score) };
      const shouldUnlock =
        assessmentType === 'baseline' || score >= 4;
      const nextBadges =
        shouldUnlock && !prev.earnedBadgeIds.includes(badgeId)
          ? [...prev.earnedBadgeIds, badgeId]
          : prev.earnedBadgeIds;

      return {
        ...prev,
        quizScores: nextScores,
        totalQuizAttempts: prev.totalQuizAttempts + 1,
        earnedBadgeIds: nextBadges,
      };
    });

    if (currentUser && currentUser.emailVerified) {
      const attemptId = `attempt_${Date.now()}`;
      const path = `users/${currentUser.uid}/quizProgress/${attemptId}`;
      try {
        await setDoc(doc(db, 'users', currentUser.uid, 'quizProgress', attemptId), {
          userId: currentUser.uid,
          quizId,
          assessmentType,
          score,
          totalQuestions,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const handleUpvoteQuestion = async (id: string) => {
    const alreadyUpvoted = state.upvotedIds.includes(id);
    const target = questions.find((q) => q.id === id);
    const delta = alreadyUpvoted ? -1 : 1;

    setState((prev) => ({
      ...prev,
      upvotedIds: alreadyUpvoted
        ? prev.upvotedIds.filter((x) => x !== id)
        : [...prev.upvotedIds, id],
    }));

    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, helpfulCount: Math.max(0, q.helpfulCount + delta) } : q
      )
    );

    if (currentUser && currentUser.emailVerified && target && !id.startsWith('cq-') && !id.startsWith('local_')) {
      const path = `communityQuestions/${id}`;
      try {
        await updateDoc(doc(db, 'communityQuestions', id), {
          helpfulCount: Math.max(0, target.helpfulCount + delta),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const handleSubmitQuestion = async (
    author: string,
    topic: CommunityQuestion['topic'],
    question: string
  ) => {
    const cleanAuthor = author.slice(0, 80);
    const cleanQuestion = question.slice(0, 600);

    if (currentUser && currentUser.emailVerified) {
      const qId = `q_${Date.now()}`;
      const path = `communityQuestions/${qId}`;
      try {
        await setDoc(doc(db, 'communityQuestions', qId), {
          authorUid: currentUser.uid,
          authorName: cleanAuthor,
          topic,
          question: cleanQuestion,
          status: 'open',
          isPublished: true,
          isVerifiedExpert: false,
          helpfulCount: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setQuestions((prev) => [
          {
            id: qId,
            author: cleanAuthor,
            authorUid: currentUser.uid,
            topic,
            question: cleanQuestion,
            status: 'open',
            isVerifiedExpert: false,
            helpfulCount: 1,
            createdAtLabel: 'Just now',
          },
          ...prev,
        ]);
        return;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }

    setQuestions((prev) => [
      {
        id: `local_${Date.now()}`,
        author: cleanAuthor,
        topic,
        question: cleanQuestion,
        status: 'open',
        isVerifiedExpert: false,
        helpfulCount: 1,
        createdAtLabel: 'Saved locally',
      },
      ...prev,
    ]);
  };

  const handleSubmitFeedback = async (
    authorName: string,
    rating: number,
    category: CommunityFeedbackItem['category'],
    comment: string
  ) => {
    const localItem: CommunityFeedbackItem = {
      id: `fb_${Date.now()}`,
      authorName,
      rating,
      category,
      comment,
      createdAtLabel: 'Just now',
    };
    setFeedbackList((prev) => [localItem, ...prev]);

    if (currentUser && currentUser.emailVerified) {
      const path = 'communityFeedback';
      try {
        await addDoc(collection(db, 'communityFeedback'), {
          authorUid: currentUser.uid,
          authorName: authorName.slice(0, 80),
          rating,
          category,
          comment: comment.slice(0, 500),
          isPublic: true,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const handlePublishAnswer = async (
    questionId: string,
    answer: string,
    answeredBy: string,
    answeredRole: string,
    isVerifiedExpert: boolean
  ) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? { ...q, status: 'answered', answer, answeredBy, answeredRole, isVerifiedExpert }
          : q
      )
    );

    if (currentUser && isAdmin && !questionId.startsWith('cq-') && !questionId.startsWith('local_')) {
      const path = `communityQuestions/${questionId}`;
      try {
        await updateDoc(doc(db, 'communityQuestions', questionId), {
          status: 'answered',
          answer: answer.slice(0, 1500),
          answeredBy: answeredBy.slice(0, 100),
          answeredRole: answeredRole.slice(0, 100),
          isVerifiedExpert,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const handleUpdateFoodPrice = async (foodId: string, newPrice: number) => {
    setCustomPrices((prev) => ({ ...prev, [foodId]: newPrice }));

    if (currentUser && isAdmin) {
      const docId = `price_${foodId}`;
      const path = `managedContent/${docId}`;
      try {
        await setDoc(doc(db, 'managedContent', docId), {
          contentType: 'food_price',
          title: foodId,
          costInr: newPrice,
          isPublished: true,
          updatedBy: currentUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  };

  const handlePublishContent = async (item: {
    contentType: ManagedContentItem['contentType'];
    title: string;
    subtitle: string;
    body: string;
    languageCode: LanguageCode;
  }) => {
    const docId = `cms_${Date.now()}`;
    const newItem: ManagedContentItem = {
      id: docId,
      ...item,
      isPublished: true,
      updatedAtLabel: 'Published just now',
    };
    setManagedItems((prev) => [newItem, ...prev]);

    if (currentUser && isAdmin) {
      const path = `managedContent/${docId}`;
      try {
        await setDoc(doc(db, 'managedContent', docId), {
          contentType: item.contentType,
          title: item.title.slice(0, 160),
          subtitle: item.subtitle.slice(0, 400),
          body: item.body.slice(0, 1500),
          languageCode: item.languageCode,
          isPublished: true,
          updatedBy: currentUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  };

  const combinedWeeklyTips: WeeklyTip[] = useMemo(() => {
    const cmsTips: WeeklyTip[] = managedItems
      .filter((m) => m.contentType === 'weekly_tip')
      .map((m) => ({
        id: m.id,
        weekLabel: 'Published Weekly Tip',
        expertName: m.subtitle || 'Aahara Saathi Editorial',
        expertRole: 'Verified Nutrition Team',
        isVerifiedExpert: true,
        title: m.title,
        summary: m.body || '',
        actionPoint: m.subtitle || 'Try incorporating this into today’s plate.',
      }));
    return [...cmsTips, ...WEEKLY_TIPS];
  }, [managedItems]);

  const plateSummaryText = useMemo(() => {
    if (state.selections.length === 0) return 'No items selected yet';
    return state.selections
      .map((s) => {
        const food = LOCAL_FOODS.find((f) => f.id === s.foodId);
        return food ? `${food.name} (${s.portion})` : s.foodId;
      })
      .join(', ');
  }, [state.selections]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getPageFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((pageId: string) => {
    const validPage: PageId = pageId in PAGE_PATHS ? (pageId as PageId) : 'overview';
    setCurrentPage(validPage);
    setMobileMenuOpen(false);
    setAddedToPlateNotice(false);
    const targetPath = PAGE_PATHS[validPage];
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const pageTabs: { id: PageId; label: string; Icon: React.ElementType }[] = [
    { id: 'overview', label: copy.navDashboard, Icon: Home },
    { id: 'plate-check', label: copy.navPlateCheck, Icon: Utensils },
    { id: 'myths', label: copy.navMythFact, Icon: BookOpenCheck },
    { id: 'budget-meals', label: copy.navBudgetMeals, Icon: ChefHat },
    { id: 'tracker', label: copy.navTracker, Icon: Droplets },
    { id: 'quizzes', label: copy.quizTitle, Icon: Award },
    { id: 'nutritionist', label: copy.askTitle, Icon: MessageCircleHeart },
    { id: 'assistant', label: copy.aiTitle, Icon: Bot },
    { id: 'impact', label: copy.impactTitle, Icon: BarChart3 },
    { id: 'admin', label: 'Admin', Icon: ShieldCheck },
  ];

  const renderActivePage = () => {
    switch (currentPage) {
      case 'overview':
        return (
          <LandingSection
            language={language}
            profile={state.profile}
            plateCount={state.selections.length}
            waterGlasses={state.tracker.waterGlasses}
            waterTarget={state.tracker.waterTarget}
            streakDays={state.tracker.weekActivity.filter(Boolean).length}
            badgesCount={state.earnedBadgeIds.length}
            onNavigate={navigateTo}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />
        );
      case 'plate-check':
        return (
          <PlateCheck
            language={language}
            selections={state.selections}
            mealHistory={state.mealHistory}
            customPrices={customPrices}
            onToggleFood={handleToggleFood}
            onChangePortion={handleChangePortion}
            onResetPlate={() => setState((prev) => ({ ...prev, selections: [] }))}
            onSavePlateLog={handleSavePlateLog}
            onBalancedPlateAchieved={() => grantBadge('balanced-plate-builder')}
          />
        );
      case 'myths':
        return (
          <MythCards
            language={language}
            onChangeLanguage={(nextLang) =>
              setState((prev) => ({
                ...prev,
                profile: { ...prev.profile, preferredLanguage: nextLang },
              }))
            }
            reviewedIds={state.reviewedMythIds}
            onCardReviewed={handleMythCardReviewed}
          />
        );
      case 'budget-meals':
        return (
          <div className="space-y-4">
            {addedToPlateNotice && (
              <div className="bg-[#EDF3EE] border border-[#C6DEC9] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#1B4332]">
                  Meal ingredients added to your Plate Check selection.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('plate-check')}
                  className="min-h-[38px] px-4 py-1.5 bg-[#1B4332] hover:bg-[#143324] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  Open Plate Check
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <BudgetMeals
              language={language}
              defaultBudgetInr={state.profile.dailyBudgetInr}
              defaultDiet={state.profile.foodPreference}
              customMealCosts={customPrices}
              onAddMealToPlate={handleAddMealToPlate}
            />
          </div>
        );
      case 'tracker':
        return (
          <TrackerSection
            language={language}
            ageGroup={state.profile.ageGroup}
            tracker={state.tracker}
            onUpdateTracker={handleUpdateTracker}
          />
        );
      case 'quizzes':
        return (
          <QuizAndBadges
            language={language}
            earnedBadgeIds={state.earnedBadgeIds}
            quizScores={state.quizScores}
            totalAttempts={state.totalQuizAttempts}
            onQuizCompleted={handleQuizCompleted}
          />
        );
      case 'nutritionist':
        return (
          <AskNutritionist
            language={language}
            weeklyTips={combinedWeeklyTips}
            questions={questions}
            upvotedIds={state.upvotedIds}
            isSignedIn={Boolean(currentUser)}
            onRequireSignIn={handleSignIn}
            onUpvote={handleUpvoteQuestion}
            onSubmitQuestion={handleSubmitQuestion}
          />
        );
      case 'assistant':
        return (
          <AiAssistant
            language={language}
            plateSummary={plateSummaryText}
            budgetInr={state.profile.dailyBudgetInr}
            foodPreference={state.profile.foodPreference}
          />
        );
      case 'impact':
        return (
          <CommunityImpact
            language={language}
            liveCounts={{
              quizzesCompleted: state.totalQuizAttempts,
              mythsCompleted: state.reviewedMythIds.length,
              plateLogsCount: state.mealHistory.length,
              habitsCompleted: state.tracker.completedHabits.length,
              baselineScorePct:
                state.quizScores['baseline-awareness'] !== undefined
                  ? state.quizScores['baseline-awareness'] * 20
                  : null,
              postScorePct:
                state.quizScores['post-learning-check'] !== undefined
                  ? state.quizScores['post-learning-check'] * 20
                  : null,
            }}
            feedbackList={feedbackList}
            onSubmitFeedback={handleSubmitFeedback}
          />
        );
      case 'admin':
        return (
          <AdminDashboard
            isSignedIn={Boolean(currentUser)}
            isAdmin={isAdmin}
            userEmail={currentUser?.email ?? null}
            questions={questions}
            feedbackList={feedbackList}
            customPrices={customPrices}
            managedItems={managedItems}
            onSignIn={handleSignIn}
            onPublishAnswer={handlePublishAnswer}
            onUpdateFoodPrice={handleUpdateFoodPrice}
            onPublishContent={handlePublishContent}
          />
        );
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#FAF8F3] text-[#1C2822] pb-20 md:pb-12 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-[#E3DFD3] md:sticky md:top-0 md:z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <a
            href={PAGE_PATHS.overview}
            onClick={(e) => {
              e.preventDefault();
              navigateTo('overview');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#1B4332] whitespace-nowrap shrink-0"
          >
            AAHARA SAATHI
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5850]"
            aria-label="Primary navigation"
          >
            {(
              [
                { id: 'plate-check', label: copy.navPlateCheck },
                { id: 'myths', label: copy.navMythFact },
                { id: 'budget-meals', label: copy.navBudgetMeals },
                { id: 'tracker', label: copy.navTracker },
                { id: 'impact', label: copy.navMore },
              ] as { id: PageId; label: string }[]
            ).map(({ id, label }) => {
              const active = currentPage === id;
              return (
                <a
                  key={id}
                  href={PAGE_PATHS[id]}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(id);
                  }}
                  className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    active
                      ? 'text-[#1B4332] font-semibold border-[#1B4332]'
                      : 'border-transparent hover:text-[#1B4332]'
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#1B4332] bg-[#EDF3EE] hover:bg-[#DFEAE0] rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="max-w-[110px] truncate">
                  {state.profile.name || currentUser.displayName || 'Account'}
                </span>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleSignIn}
                className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1B4332] hover:bg-[#143324] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {authLoading ? 'Loading...' : 'Sign In'}
              </button>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <p className="text-xs font-medium text-[#92400E] bg-[#FFF8EB] border border-[#E5D3B3] rounded-xl px-4 py-2.5">
            {authError}
          </p>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-6">
        {/* Page Switcher Bar across all dedicated pages */}
        <nav
          aria-label="Application pages"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
        >
          {pageTabs.map(({ id, label, Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1B4332] text-white'
                    : 'bg-white border border-[#E3DFD3] text-[#4A5850] hover:border-[#52796F] hover:text-[#1B4332]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </nav>

        {currentPage !== 'overview' && (
          <div>
            <button
              type="button"
              onClick={() => navigateTo('overview')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52796F] hover:text-[#1B4332] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to {copy.navDashboard}
            </button>
          </div>
        )}

        {/* Active Page View */}
        {renderActivePage()}
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-14 pt-8 border-t border-[#E3DFD3] text-xs text-[#5B6860] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <span>AAHARA SAATHI · Eat Smart. Stay Healthy. Start Local.</span>
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Educational community wellness platform — not a substitute for professional medical diagnosis.
          </span>
          <button
            type="button"
            onClick={() => navigateTo('admin')}
            className="font-semibold text-[#1B4332] hover:underline cursor-pointer"
          >
            Admin Console
          </button>
        </div>
      </footer>

      <OnboardingModal
        isOpen={isOnboardingOpen}
        initialProfile={state.profile}
        onSave={handleSaveProfile}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Mobile All-Pages Sheet */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl border-t border-[#E3DFD3] p-5 pb-8 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-[#1C2822]">All Pages</h2>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close pages menu"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#4A5850] hover:bg-[#FAF8F3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {pageTabs.map(({ id, label, Icon }) => {
                const active = currentPage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigateTo(id)}
                    className={`min-h-[48px] px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-[#FAF8F3] border border-[#E3DFD3] text-[#1C2822]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (<= 15% viewport height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-15 bg-white/95 backdrop-blur-md border-t border-[#E3DFD3] grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'overview', label: 'Home', Icon: Home },
            { id: 'plate-check', label: 'Plate', Icon: Utensils },
            { id: 'myths', label: 'Myths', Icon: BookOpenCheck },
            { id: 'budget-meals', label: 'Meals', Icon: IndianRupee },
          ] as { id: PageId; label: string; Icon: React.ElementType }[]
        ).map(({ id, label, Icon }) => {
          const active = currentPage === id && !mobileMenuOpen;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigateTo(id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[#1B4332] font-semibold' : 'text-[#5B6860]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] leading-none">{label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            mobileMenuOpen ||
            !['overview', 'plate-check', 'myths', 'budget-meals'].includes(currentPage)
              ? 'text-[#1B4332] font-semibold'
              : 'text-[#5B6860]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[11px] leading-none">Pages</span>
        </button>
      </nav>
    </div>
  );
}
