import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, MYTH_CARDS } from '../data/healthData';
import { UI_TRANSLATIONS } from '../data/i18n';
import { LanguageCode } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface MythCardsProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  reviewedIds: string[];
  onCardReviewed: (cardId: string) => void;
}

export const MythCards: React.FC<MythCardsProps> = ({
  language,
  onChangeLanguage,
  reviewedIds,
  onCardReviewed,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealedMap, setRevealedMap] = useState<Record<string, 'myth' | 'fact'>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const pointerStartX = useRef<number | null>(null);

  const copy = UI_TRANSLATIONS[language];
  const card = MYTH_CARDS[currentIndex];
  const content = card.translations[language];
  const userChoice = revealedMap[card.id];
  const isRevealed = Boolean(userChoice);

  const goToIndex = (nextIdx: number) => {
    stopSpeaking();
    setIsSpeaking(false);
    setAudioNote(null);
    const wrapped = (nextIdx + MYTH_CARDS.length) % MYTH_CARDS.length;
    setCurrentIndex(wrapped);
  };

  const handleGuess = (guess: 'myth' | 'fact') => {
    setRevealedMap((prev) => ({ ...prev, [card.id]: guess }));
    onCardReviewed(card.id);
  };

  const handleListen = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    setAudioNote(null);
    const textToRead = isRevealed
      ? `${content.claim}. ${content.verdictLabel}. ${content.explanation} ${content.whyMisconception} ${content.takeaway}`
      : `${content.claim}`;

    speakText(
      textToRead,
      language,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
      (err) => {
        setIsSpeaking(false);
        setAudioNote(err);
      }
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    pointerStartX.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    setDragOffsetX(Math.max(-90, Math.min(90, delta)));
  };

  const handlePointerUp = () => {
    if (pointerStartX.current === null) return;
    if (dragOffsetX < -45) {
      goToIndex(currentIndex + 1);
    } else if (dragOffsetX > 45) {
      goToIndex(currentIndex - 1);
    }
    pointerStartX.current = null;
    setDragOffsetX(0);
  };

  const answeredCorrectly =
    userChoice &&
    ((userChoice === 'fact' && card.isFact) || (userChoice === 'myth' && !card.isFact));

  return (
    <section id="myth-facts" aria-labelledby="myth-facts-heading" className="scroll-mt-20">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#52796F]">
            Feature 02 · Audio-Supported Education
          </p>
          <h2
            id="myth-facts-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
          >
            {copy.mythTitle}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
            {copy.mythDesc}
          </p>
        </div>

        <div
          className="inline-flex flex-wrap gap-1 p-1 bg-white border border-[#E3DFD3] rounded-xl self-start"
          role="group"
          aria-label="Choose card language"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const active = language === option.code;
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsSpeaking(false);
                  setAudioNote(null);
                  onChangeLanguage(option.code);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#1B4332] text-white' : 'text-[#4A5850] hover:text-[#1C2822]'
                }`}
              >
                {option.nativeLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              transform: `translateX(${dragOffsetX}px)`,
              transition: dragOffsetX === 0 ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
            }}
            className="bg-white border border-[#E3DFD3] rounded-2xl p-6 sm:p-8 shadow-xs select-none touch-pan-y flex flex-col justify-between h-full"
          >
            <div>
              <div className="flex items-center justify-between gap-4 text-xs text-[#5B6860] mb-5">
                <span className="tabular-nums">
                  Card {currentIndex + 1} of {MYTH_CARDS.length} · {card.topic}
                  {card.isDailyChallenge ? ' · Today’s Challenge' : ''}
                </span>
                <span className="tabular-nums shrink-0 font-semibold text-[#1B4332]">
                  {reviewedIds.length}/{MYTH_CARDS.length} completed
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1C2822] leading-snug text-balance">
                {content.claim}
              </h3>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleListen}
                  className={`inline-flex items-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSpeaking
                      ? 'bg-[#1C2822] text-white'
                      : 'bg-[#1B4332] hover:bg-[#143324] text-white'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      Listen ({LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel})
                    </>
                  )}
                </button>

                {!isRevealed && (
                  <span className="text-xs text-[#5B6860]">
                    Swipe card or select Myth / Fact below
                  </span>
                )}
              </div>

              {audioNote && (
                <p className="mt-2 text-xs text-amber-700" role="status">
                  {audioNote}
                </p>
              )}

              {!isRevealed ? (
                <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleGuess('myth')}
                    className="min-h-[54px] px-5 py-3 rounded-xl border border-[#E5D3B3] bg-[#FFF8EB] hover:bg-[#FDEFD6] text-[#1C2822] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4 text-[#D97706]" />
                    Myth
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuess('fact')}
                    className="min-h-[54px] px-5 py-3 rounded-xl border border-[#CFE0D2] bg-[#EDF3EE] hover:bg-[#DFEAE0] text-[#1C2822] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#1B4332]" />
                    Fact
                  </button>
                </div>
              ) : (
                <div className="mt-6 p-5 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3] space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {card.isFact ? (
                      <CheckCircle2 className="w-5 h-5 text-[#1B4332] shrink-0" />
                    ) : (
                      <HelpCircle className="w-5 h-5 text-[#D97706] shrink-0" />
                    )}
                    <span
                      className={`text-sm font-bold ${
                        card.isFact ? 'text-[#1B4332]' : 'text-[#B45309]'
                      }`}
                    >
                      {content.verdictLabel}
                    </span>
                    <span className="text-xs text-[#5B6860]">
                      · {answeredCorrectly ? 'Correctly identified' : 'Learned something new'}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-[#1C2822] leading-relaxed">
                    {content.explanation}
                  </p>

                  <div className="pt-2 border-t border-[#E8E4D8] text-xs sm:text-sm text-[#4A5850]">
                    <span className="font-semibold text-[#1C2822]">Why this misconception exists: </span>
                    {content.whyMisconception}
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-[#1B4332]">
                    Practical takeaway: {content.takeaway}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#EEEAE0] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => goToIndex(currentIndex - 1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C2822] bg-white border border-[#D8D3C5] rounded-xl hover:bg-[#FAF8F3] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="flex items-center gap-1.5" aria-label="Card progress">
                {MYTH_CARDS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={`Go to card ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === currentIndex
                        ? 'w-6 bg-[#1B4332]'
                        : reviewedIds.includes(item.id)
                          ? 'w-2 bg-[#52796F]'
                          : 'w-2 bg-[#D8D3C5]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => goToIndex(currentIndex + 1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium text-[#1C2822] bg-[#EDF3EE] rounded-xl hover:bg-[#DFEAE0] transition-colors cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E3DFD3] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#1C2822] mb-1">
              Daily Evidence-Informed Cards
            </h3>
            <p className="text-xs text-[#5B6860] mb-4">
              Jump to any nutrition statement in English, Kannada, or Hindi.
            </p>
            <div className="divide-y divide-[#EEEAE0]">
              {MYTH_CARDS.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                const seen = reviewedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`w-full text-left py-3 px-2.5 min-h-[52px] flex items-center justify-between gap-3 rounded-xl transition-colors cursor-pointer ${
                      isCurrent ? 'bg-[#EDF3EE]' : 'hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm truncate ${
                          isCurrent ? 'font-semibold text-[#1B4332]' : 'font-medium text-[#1C2822]'
                        }`}
                      >
                        {item.translations[language].claim}
                      </p>
                      <span className="text-xs text-[#5B6860]">
                        {item.topic} · {seen ? 'Completed' : 'Unread'}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B6860] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
