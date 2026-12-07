import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  kn: 'Kannada (ಕನ್ನಡ)',
  hi: 'Hindi (हिन्दी)',
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'aahara-saathi' });
});

app.post('/api/nutrition-assistant', async (req, res) => {
  try {
    const body = req.body as {
      message?: unknown;
      language?: unknown;
      plateSummary?: unknown;
      budgetInr?: unknown;
      foodPreference?: unknown;
      history?: unknown;
    };

    if (typeof body.message !== 'string' || !body.message.trim()) {
      return res.status(400).json({ error: 'Please enter a nutrition question.' });
    }

    const userMessage = body.message.trim().slice(0, 800);
    const langCode = typeof body.language === 'string' && LANGUAGE_NAMES[body.language] ? body.language : 'en';
    const plateSummary =
      typeof body.plateSummary === 'string' ? body.plateSummary.slice(0, 400) : 'No plate logged yet';
    const budgetInr =
      typeof body.budgetInr === 'number' && Number.isFinite(body.budgetInr) ? body.budgetInr : 50;
    const foodPreference =
      typeof body.foodPreference === 'string' ? body.foodPreference.slice(0, 40) : 'general';

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured yet. Please check Settings > Secrets.',
      });
    }

    const historyItems = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .filter(
            (item): item is { role: 'user' | 'assistant'; text: string } =>
              Boolean(item) &&
              typeof item === 'object' &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.text === 'string'
          )
          .map((item) => `${item.role === 'user' ? 'User' : 'Aahara Saathi Assistant'}: ${item.text.slice(0, 400)}`)
          .join('\n')
      : '';

    const systemInstruction = [
      'You are the Aahara Saathi Educational Nutrition Assistant ("Eat Smart. Stay Healthy. Start Local.").',
      `Respond strictly in ${LANGUAGE_NAMES[langCode]}.`,
      'Keep your tone warm, encouraging, practical, and easy to understand for students, families, and rural communities.',
      'Focus on affordable, locally available Indian foods (ragi, jowar, rice, dal, sambar, curd, buttermilk, seasonal greens, guava, banana, peanuts, sprouts, eggs).',
      'Explain nutrition concepts clearly, suggest practical budget food combinations, clarify food myths, and help interpret Plate Check results.',
      'SAFETY & ACCURACY RULES:',
      '1. You are an educational assistant, NOT a licensed dietitian or doctor.',
      '2. NEVER diagnose medical conditions, prescribe medication, or recommend unsafe/extreme diets.',
      '3. NEVER invent exact laboratory nutrition numbers or exact local market prices—frame estimates as approximate and mention that preparation/portions vary.',
      '4. If the user asks about a medical symptom, pregnancy condition, or disease, kindly advise consulting a qualified doctor or registered dietitian.',
      'Keep responses concise (3–5 short sentences or 3 clean bullet points).',
    ].join('\n');

    const promptContext = [
      `User Context -> Language: ${LANGUAGE_NAMES[langCode]}, Daily Food Budget: ~₹${budgetInr}, Preference: ${foodPreference}`,
      `Current Plate Check Summary: ${plateSummary}`,
      historyItems ? `Recent Conversation:\n${historyItems}` : '',
      `User Question: ${userMessage}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptContext,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text?.trim();
    if (!replyText) {
      return res.status(502).json({
        error: 'The assistant could not generate a response right now. Please try again.',
      });
    }

    return res.json({
      reply: replyText,
      disclaimer:
        'Educational guidance only — not medical advice or a substitute for a licensed dietitian.',
    });
  } catch (error) {
    console.error('Gemini assistant route error:', error);
    return res.status(500).json({
      error: 'Unable to reach the AI Nutrition Assistant right now. Please try again shortly.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aahara Saathi server running on http://localhost:${PORT}`);
  });
}

startServer();
