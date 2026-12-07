import React, { useState } from 'react';
import { Bot, Send, ShieldAlert, Volume2 } from 'lucide-react';
import { UI_TRANSLATIONS } from '../data/i18n';
import { FoodPreference, LanguageCode } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AiAssistantProps {
  language: LanguageCode;
  plateSummary: string;
  budgetInr: number;
  foodPreference: FoodPreference;
}

const STARTER_PROMPTS: Record<LanguageCode, string[]> = {
  en: [
    'Help me understand my current Plate Check results',
    'Suggest a ₹30 vegetarian protein boost using local foods',
    'What can replace expensive vitamin supplements?',
    'How can I avoid afternoon sleepiness after rice lunch?',
  ],
  kn: [
    'ನನ್ನ ಇಂದಿನ ಪ್ಲೇಟ್ ಚೆಕ್ ಫಲಿತಾಂಶವನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸಿ',
    '₹30 ಒಳಗೆ ಸ್ಥಳೀಯ ಪ್ರೋಟೀನ್ ಆಹಾರಗಳನ್ನು ಸೂಚಿಸಿ',
    'ದುಬಾರಿ ವಿಟಮಿನ್ ಮಾತ್ರೆಗಳ ಬದಲಿಗೆ ಮನೆಯ ಆಹಾರ ಯಾವುದು?',
  ],
  hi: [
    'मेरे आज के प्लेट चेक के नतीजे आसान भाषा में समझाएं',
    '₹30 के अंदर देसी प्रोटीन वाले भोजन के विकल्प बताएं',
    'महंगे सप्लीमेंट की जगह रोज़ का कौन-सा खाना बेहतर है?',
  ],
};

export const AiAssistant: React.FC<AiAssistantProps> = ({
  language,
  plateSummary,
  budgetInr,
  foodPreference,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const copy = UI_TRANSLATIONS[language];

  const sendPrompt = async (promptText: string) => {
    const cleaned = promptText.trim();
    if (!cleaned || isLoading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: cleaned,
    };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/nutrition-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleaned,
          language,
          plateSummary,
          budgetInr,
          foodPreference,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setErrorMsg(data.error || 'Could not reach the AI Nutrition Assistant.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply as string,
        },
      ]);
    } catch {
      setErrorMsg('Network error while contacting the assistant. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const handleSpeak = (msg: ChatMessage) => {
    if (speakingId === msg.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    speakText(
      msg.text,
      language,
      () => setSpeakingId(msg.id),
      () => setSpeakingId(null),
      () => setSpeakingId(null)
    );
  };

  return (
    <section id="ai-assistant" aria-labelledby="ai-assistant-heading" className="scroll-mt-20">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#52796F]">
          Feature 07 · Optional Educational Guide
        </p>
        <h2
          id="ai-assistant-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
        >
          {copy.aiTitle}
        </h2>
        <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
          {copy.aiDesc}
        </p>
      </div>

      <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
        {/* Safety notice */}
        <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E5E0D3] flex items-start gap-2.5 mb-5">
          <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
          <p className="text-xs text-[#4A5850] leading-relaxed">
            <strong>Educational AI Companion — Not a Licensed Dietitian:</strong> Explains local nutrition concepts, affordable swaps, and Plate Check summaries in your selected language. Never diagnoses medical conditions or prescribes diets.
          </p>
        </div>

        {/* Starter Prompts */}
        <div className="flex flex-wrap gap-2 mb-5">
          {STARTER_PROMPTS[language].map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => sendPrompt(prompt)}
              className="min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1B4332] bg-[#EDF3EE] hover:bg-[#DFEAE0] rounded-xl text-left transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Conversation Feed */}
        <div className="min-h-[200px] max-h-[380px] overflow-y-auto space-y-3 p-4 rounded-xl bg-[#FAF8F3] border border-[#E8E4D8] mb-4">
          {messages.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#5B6860]">
              <Bot className="w-6 h-6 mx-auto mb-2 text-[#52796F]" />
              Ask any question about affordable local meals, Plate Check results, or everyday nutrition myths.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#1B4332] text-white'
                      : 'bg-white border border-[#E3DFD3] text-[#1C2822]'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  {msg.role === 'assistant' && (
                    <div className="mt-2 pt-2 border-t border-[#EEEAE0] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#5B6860]">
                        Educational estimate · Verify local prices
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg)}
                        aria-label={speakingId === msg.id ? 'Stop audio' : 'Read answer aloud'}
                        className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-[#1B4332] hover:bg-[#EDF3EE] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-[#E3DFD3] rounded-2xl px-4 py-3 text-xs text-[#5B6860]">
                Thinking through local food options...
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <p className="mb-3 text-xs font-medium text-[#B45309]" role="alert">
            {errorMsg}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            maxLength={600}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask in English, ಕನ್ನಡ, or हिन्दी about local foods & budget nutrition..."
            aria-label="Ask AI Nutrition Assistant"
            className="flex-1 min-h-[48px] px-4 py-2.5 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="min-h-[48px] px-5 py-2.5 bg-[#1B4332] hover:bg-[#143324] disabled:opacity-50 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Ask Assistant
          </button>
        </form>
      </div>
    </section>
  );
};
