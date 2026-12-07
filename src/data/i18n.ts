import { LanguageCode } from '../types';

export interface UiCopy {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaPlateCheck: string;
  ctaExploreMeals: string;
  navDashboard: string;
  navPlateCheck: string;
  navMythFact: string;
  navBudgetMeals: string;
  navTracker: string;
  navMore: string;
  problemTitle: string;
  problemDesc: string;
  howItWorksTitle: string;
  plateCheckTitle: string;
  plateCheckDesc: string;
  mythTitle: string;
  mythDesc: string;
  budgetTitle: string;
  budgetDesc: string;
  trackerTitle: string;
  trackerDesc: string;
  quizTitle: string;
  quizDesc: string;
  askTitle: string;
  askDesc: string;
  aiTitle: string;
  aiDesc: string;
  impactTitle: string;
  impactDesc: string;
}

export const UI_TRANSLATIONS: Record<LanguageCode, UiCopy> = {
  en: {
    brandName: 'Aahara Saathi',
    tagline: 'Eat Smart. Stay Healthy. Start Local.',
    heroTitle: 'Healthy eating should never be expensive, complicated, or out of reach.',
    heroSubtitle:
      'Score your local plate in seconds, bust everyday food myths with audio in your language, discover nutritious Indian meals under ₹30–₹100, and build calm daily habits.',
    ctaPlateCheck: 'Start Smart Plate Check',
    ctaExploreMeals: 'Plan a Budget Meal',
    navDashboard: 'Overview',
    navPlateCheck: 'Plate Check',
    navMythFact: 'Myth vs Fact',
    navBudgetMeals: 'Budget Meals',
    navTracker: 'Habits & BMI',
    navMore: 'Quizzes & Impact',
    problemTitle: 'Why Aahara Saathi Exists',
    problemDesc:
      'Many students and families skip balanced nutrition not from lack of care, but because health apps push expensive imported ingredients, confusing calorie math, and English-only advice. Aahara Saathi begins with your own kitchen.',
    howItWorksTitle: 'How Aahara Saathi Works',
    plateCheckTitle: 'Smart Plate Check',
    plateCheckDesc:
      'Select familiar Indian foods and approximate portions to see estimated carbohydrates, protein, fibre, and micronutrients with practical suggestions.',
    mythTitle: 'Myth vs Fact',
    mythDesc:
      'Swipe through short daily cards, uncover why food misconceptions exist, and listen in English, Kannada, or Hindi.',
    budgetTitle: 'Budget Meal Planner',
    budgetDesc:
      'Discover seasonal local Indian meals for ₹30, ₹50, ₹75, ₹100, or search directly with ingredients already in your kitchen.',
    trackerTitle: 'BMI, Hydration & Habit Tracker',
    trackerDesc:
      'Non-judgmental daily check-ins for water, fruits, greens, regular meals, and supportive screening context.',
    quizTitle: 'Quizzes & Awareness Badges',
    quizDesc:
      'Compare baseline and post-learning awareness scores while unlocking milestone badges.',
    askTitle: 'Ask a Nutritionist',
    askDesc:
      'Weekly tips, student volunteer insights, and verified guest dietitian Q&A.',
    aiTitle: 'AI Nutrition Assistant',
    aiDesc:
      'Ask practical questions about local food swaps, budget combinations, and Plate Check results in your language.',
    impactTitle: 'Community Impact Dashboard',
    impactDesc:
      'Transparent demonstration metrics combined with live community participation and pre/post awareness scores.',
  },
  kn: {
    brandName: 'ಆಹಾರ ಸಾಥಿ',
    tagline: 'ಬುದ್ಧಿವಂತಿಕೆಯಿಂದ ತಿನ್ನಿ. ಆರೋಗ್ಯವಾಗಿರಿ. ಸ್ಥಳೀಯ ಆಹಾರದಿಂದ ಆರಂಭಿಸಿ.',
    heroTitle: 'ಆರೋಗ್ಯಕರ ಆಹಾರವು ದುಬಾರಿ, ಸಂಕೀರ್ಣ ಅಥವಾ ಕೈಗೆಟುಕದಂತಿರಬಾರದು.',
    heroSubtitle:
      'ನಿಮ್ಮ ದೈನಂದಿನ ತಟ್ಟೆಯ ಪೋಷಣೆಯನ್ನು ಪರಿಶೀಲಿಸಿ, ಕನ್ನಡ ಧ್ವನಿಯೊಂದಿಗೆ ಆಹಾರದ ತಪ್ಪು ಕಲ್ಪನೆಗಳನ್ನು ದೂರಮಾಡಿ, ₹30–₹100 ಬಜೆಟ್‌ನಲ್ಲಿ ಪೌಷ್ಟಿಕ ಸ್ಥಳೀಯ ಊಟಗಳನ್ನು ಹುಡುಕಿ.',
    ctaPlateCheck: 'ಪ್ಲೇಟ್ ಚೆಕ್ ಆರಂಭಿಸಿ',
    ctaExploreMeals: 'ಬಜೆಟ್ ಊಟ ನೋಡಿ',
    navDashboard: 'ಅವಲೋಕನ',
    navPlateCheck: 'ಪ್ಲೇಟ್ ಚೆಕ್',
    navMythFact: 'ತಪ್ಪು vs ಸತ್ಯ',
    navBudgetMeals: 'ಬಜೆಟ್ ಊಟ',
    navTracker: 'ಅಭ್ಯಾಸ ಮತ್ತು BMI',
    navMore: 'ರಸಪ್ರಶ್ನೆ ಮತ್ತು ಪರಿಣಾಮ',
    problemTitle: 'ಆಹಾರ ಸಾಥಿ ಏಕೆ ಮುಖ್ಯ?',
    problemDesc:
      'ಬಹಳಷ್ಟು ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಕುಟುಂಬಗಳಿಗೆ ಆರೋಗ್ಯದ ಕಾಳಜಿ ಇದ್ದರೂ ದುಬಾರಿ ಆಹಾರ ಪದಾರ್ಥಗಳು ಮತ್ತು ಕಠಿಣ ಕ್ಯಾಲೋರಿ ಲೆಕ್ಕದಿಂದಾಗಿ ಪೋಷಣೆ ದೂರವಾಗುತ್ತದೆ. ಆಹಾರ ಸಾಥಿ ನಿಮ್ಮ ಅಡುಗೆಮನೆಯ ಆಹಾರದಿಂದಲೇ ಆರಂಭವಾಗುತ್ತದೆ.',
    howItWorksTitle: 'ಆಹಾರ ಸಾಥಿ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    plateCheckTitle: 'ಸ್ಮಾರ್ಟ್ ಪ್ಲೇಟ್ ಚೆಕ್',
    plateCheckDesc:
      'ನೀವು ತಿಂದ ರಾಗಿ ಮುದ್ದೆ, ದೋಸೆ, ಅನ್ನ, ಬೇಳೆ ಅಥವಾ ಹಣ್ಣುಗಳನ್ನು ಆರಿಸಿ ಅಂದಾಜು ಪೋಷಣೆ ಮತ್ತು ಸುಲಭ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    mythTitle: 'ತಪ್ಪು ಕಲ್ಪನೆ vs ಸತ್ಯ',
    mythDesc:
      'ದೈನಂದಿನ ಕಾರ್ಡ್‌ಗಳನ್ನು ಸ್ವೈಪ್ ಮಾಡಿ, ತಪ್ಪು ಕಲ್ಪನೆ ಏಕೆ ಹುಟ್ಟಿತು ತಿಳಿಯಿರಿ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ.',
    budgetTitle: 'ಬಜೆಟ್ ಊಟದ ಯೋಜಕ',
    budgetDesc:
      '₹30, ₹50, ₹75 ಅಥವಾ ₹100 ಬಜೆಟ್‌ನಲ್ಲಿ ಹಾಗೂ ನಿಮ್ಮ ಮನೆಯಲ್ಲಿರುವ ಸಾಮಗ್ರಿಗಳಿಂದ ಆರೋಗ್ಯಕರ ಊಟಗಳನ್ನು ಹುಡುಕಿ.',
    trackerTitle: 'BMI, ನೀರು ಮತ್ತು ಅಭ್ಯಾಸ ಟ್ರ್ಯಾಕರ್',
    trackerDesc:
      'ಯಾವುದೇ ಒತ್ತಡವಿಲ್ಲದೆ ದಿನನಿತ್ಯದ ನೀರು, ಹಣ್ಣು, ತರಕಾರಿ ಮತ್ತು ಉತ್ತಮ ಅಭ್ಯಾಸಗಳನ್ನು ದಾಖಲಿಸಿ.',
    quizTitle: 'ರಸಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಬ್ಯಾಡ್ಜ್‌ಗಳು',
    quizDesc:
      'ಮೂಲಭೂತ ಮತ್ತು ಕಲಿಕೆಯ ನಂತರದ ರಸಪ್ರಶ್ನೆಗಳ ಮೂಲಕ ನಿಮ್ಮ ಪೋಷಣಾ ಜಾಗೃತಿಯನ್ನು ಅಳೆಯಿರಿ.',
    askTitle: 'ಪೋಷಣಾ ತಜ್ಞರನ್ನು ಕೇಳಿ',
    askDesc:
      'ವಾರದ ಸಲಹೆಗಳು, ಆರೋಗ್ಯ ಸ್ವಯಂಸೇವಕರ ಮಾಹಿತಿ ಮತ್ತು ಪರಿಶೀಲಿತ ಆಹಾರ ತಜ್ಞರ ಉತ್ತರಗಳು.',
    aiTitle: 'AI ಪೋಷಣಾ ಸಹಾಯಕ',
    aiDesc:
      'ಕಡಿಮೆ ವೆಚ್ಚದ ಸ್ಥಳೀಯ ಆಹಾರ ಬದಲಾವಣೆಗಳು ಮತ್ತು ಪ್ಲೇಟ್ ಚೆಕ್ ಫಲಿತಾಂಶಗಳ ಬಗ್ಗೆ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ.',
    impactTitle: 'ಸಮುದಾಯ ಪರಿಣಾಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    impactDesc:
      'ಭಾಗವಹಿಸುವಿಕೆಯ ಅಂಕಿಅಂಶಗಳು ಮತ್ತು ಕಲಿಕೆಯ ಮುನ್ನ ಹಾಗೂ ನಂತರದ ಜಾಗೃತಿ ಹೋಲಿಕೆ.',
  },
  hi: {
    brandName: 'आहार साथी',
    tagline: 'समझदारी से खाएं। स्वस्थ रहें। स्थानीय भोजन से शुरुआत करें।',
    heroTitle: 'स्वस्थ भोजन न तो महंगा होना चाहिए, न ही जटिल या पहुंच से बाहर।',
    heroSubtitle:
      'अपनी रोज़ की थाली का पोषण जांचें, अपनी भाषा में ऑडियो के साथ खाने से जुड़े मिथक तोड़ें, ₹30–₹100 में पौष्टिक भारतीय भोजन खोजें और आसान आदतें बनाएं।',
    ctaPlateCheck: 'स्मार्ट प्लेट चेक शुरू करें',
    ctaExploreMeals: 'बजट भोजन योजना देखें',
    navDashboard: 'मुख्य पृष्ठ',
    navPlateCheck: 'प्लेट चेक',
    navMythFact: 'मिथक बनाम तथ्य',
    navBudgetMeals: 'बजट भोजन',
    navTracker: 'आदतें व BMI',
    navMore: 'क्विज़ व प्रभाव',
    problemTitle: 'आहार साथी क्यों ज़रूरी है',
    problemDesc:
      'अधिकांश छात्र और परिवार महंगे विदेशी खाद्य पदार्थों और कठिन कैलोरी गणना की वजह से पोषण से दूर हो जाते हैं। आहार साथी आपकी अपनी रसोई के देसी भोजन से शुरुआत करता है।',
    howItWorksTitle: 'आहार साथी कैसे काम करता है',
    plateCheckTitle: 'स्मार्ट प्लेट चेक',
    plateCheckDesc:
      'रोटी, चावल, दाल, रागी, डोसा या मौसमी सब्ज़ी चुनकर अनुमानित पोषण और आसान सुधार सुझाव देखें।',
    mythTitle: 'मिथक बनाम तथ्य',
    mythDesc:
      'रोज़ाना के कार्ड स्वाइप करें, जानें कि गलत धारणा क्यों बनी और हिन्दी ऑडियो में सुनें।',
    budgetTitle: 'बजट भोजन योजनाकार',
    budgetDesc:
      '₹30, ₹50, ₹75, ₹100 के बजट में या घर में मौजूद सामग्री से तुरंत पौष्टिक भोजन खोजें।',
    trackerTitle: 'BMI, पानी और आदत ट्रैकर',
    trackerDesc:
      'बिना किसी दबाव या आलोचना के रोज़ पानी, फल, सब्ज़ी और नियमित भोजन की आदतें दर्ज करें।',
    quizTitle: 'क्विज़ और बैज',
    quizDesc:
      'शुरुआती और सीखने के बाद के क्विज़ से अपनी पोषण जागरूकता में सुधार मापें।',
    askTitle: 'पोषण विशेषज्ञ से पूछें',
    askDesc:
      'साप्ताहिक सुझाव, छात्र स्वास्थ्य स्वयंसेवक नोट्स और सत्यापित डाइटीशियन उत्तर।',
    aiTitle: 'AI पोषण सहायक',
    aiDesc:
      'किफायती देसी विकल्पों और अपने प्लेट चेक के नतीजों के बारे में सरल भाषा में पूछें।',
    impactTitle: 'सामुदायिक प्रभाव डैशबोर्ड',
    impactDesc:
      'प्रदर्शन डेटा के साथ वास्तविक भागीदारी और जागरूकता सुधार के ग्राफ।',
  },
};
