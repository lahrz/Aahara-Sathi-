import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  MessageSquarePlus,
  Send,
  ThumbsUp,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { UI_TRANSLATIONS } from '../data/i18n';
import { CommunityQuestion, LanguageCode, WeeklyTip } from '../types';
import { speakText, stopSpeaking } from '../utils/speech';

interface AskNutritionistProps {
  language: LanguageCode;
  weeklyTips: WeeklyTip[];
  questions: CommunityQuestion[];
  upvotedIds: string[];
  isSignedIn: boolean;
  onRequireSignIn: () => void;
  onUpvote: (id: string) => void;
  onSubmitQuestion: (
    author: string,
    topic: CommunityQuestion['topic'],
    question: string
  ) => Promise<void> | void;
}

const TOPICS: ('All' | CommunityQuestion['topic'])[] = [
  'All',
  'Hostel & Budget',
  'Energy & Focus',
  'Local Foods',
  'Myths',
];

export const AskNutritionist: React.FC<AskNutritionistProps> = ({
  language,
  weeklyTips,
  questions,
  upvotedIds,
  isSignedIn,
  onRequireSignIn,
  onUpvote,
  onSubmitQuestion,
}) => {
  const [selectedTipIdx, setSelectedTipIdx] = useState(0);
  const [topicFilter, setTopicFilter] = useState<'All' | CommunityQuestion['topic']>('All');
  const [authorName, setAuthorName] = useState('');
  const [questionTopic, setQuestionTopic] = useState<CommunityQuestion['topic']>('Hostel & Budget');
  const [questionText, setQuestionText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSpeakingTip, setIsSpeakingTip] = useState(false);

  const copy = UI_TRANSLATIONS[language];
  const activeTip = weeklyTips[selectedTipIdx] ?? weeklyTips[0];

  const filteredQuestions = useMemo(() => {
    if (topicFilter === 'All') return questions;
    return questions.filter((q) => q.topic === topicFilter);
  }, [questions, topicFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleaned = questionText.trim();
    if (cleaned.length < 5) {
      setFormError('Please write a question of at least 5 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitQuestion(authorName.trim() || 'Student Member', questionTopic, cleaned);
      setQuestionText('');
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 3500);
    } catch {
      setFormError('Could not save your question right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSpeakTip = () => {
    if (!activeTip) return;
    if (isSpeakingTip) {
      stopSpeaking();
      setIsSpeakingTip(false);
      return;
    }
    const text = `${activeTip.weekLabel} by ${activeTip.expertName}. ${activeTip.title}. ${activeTip.summary} ${activeTip.actionPoint}`;
    speakText(
      text,
      language,
      () => setIsSpeakingTip(true),
      () => setIsSpeakingTip(false),
      () => setIsSpeakingTip(false)
    );
  };

  return (
    <section id="ask-nutritionist" aria-labelledby="ask-nutritionist-heading" className="scroll-mt-20">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#52796F]">
          Feature 06 · Dietitian &amp; Volunteer Q&amp;A
        </p>
        <h2
          id="ask-nutritionist-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] text-balance"
        >
          {copy.askTitle}
        </h2>
        <p className="mt-1 text-sm sm:text-base text-[#4A5850] max-w-2xl">
          {copy.askDesc}
        </p>
      </div>

      {activeTip && (
        <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-7 mb-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EEEAE0]">
            <div className="flex items-center gap-2 text-xs text-[#5B6860]">
              {activeTip.isVerifiedExpert ? (
                <BadgeCheck className="w-4 h-4 text-[#1B4332] shrink-0" />
              ) : (
                <UserCheck className="w-4 h-4 text-[#D97706] shrink-0" />
              )}
              <span>
                <strong className="text-[#1C2822]">
                  {activeTip.isVerifiedExpert ? 'Verified Expert' : 'Volunteer Educational Note'}
                </strong>{' '}
                · {activeTip.expertName} ({activeTip.expertRole})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex p-1 bg-[#FAF8F3] border border-[#E3DFD3] rounded-lg">
                {weeklyTips.map((tip, idx) => (
                  <button
                    key={tip.id}
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setIsSpeakingTip(false);
                      setSelectedTipIdx(idx);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      selectedTipIdx === idx
                        ? 'bg-[#1B4332] text-white'
                        : 'text-[#4A5850] hover:text-[#1C2822]'
                    }`}
                  >
                    {idx === 0 ? 'Weekly Dietitian Tip' : idx === 1 ? 'Volunteer Note' : `Tip ${idx + 1}`}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSpeakTip}
                aria-label={isSpeakingTip ? 'Stop reading tip' : 'Listen to weekly tip'}
                className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  isSpeakingTip
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'bg-white text-[#1C2822] border-[#D8D3C5] hover:bg-[#FAF8F3]'
                }`}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <h3 className="font-display text-xl font-bold text-[#1C2822] mt-4">
            {activeTip.title}
          </h3>
          <p className="mt-2 text-sm sm:text-base text-[#4A5850] leading-relaxed max-w-3xl">
            {activeTip.summary}
          </p>
          <p className="mt-3 text-sm font-semibold text-[#1B4332]">
            Try this week: {activeTip.actionPoint}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Q&A Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#E3DFD3] rounded-xl w-fit">
            {TOPICS.map((topic) => {
              const active = topicFilter === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setTopicFilter(topic)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#1B4332] text-white' : 'text-[#4A5850] hover:text-[#1C2822]'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>

          {filteredQuestions.map((item) => {
            const hasUpvoted = upvotedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-[#E3DFD3] rounded-2xl p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#5B6860] mb-2">
                  <span>
                    {item.author} · {item.topic} · {item.createdAtLabel}
                  </span>
                  <span className="font-semibold text-[#1B4332]">
                    {item.status === 'answered' ? 'Answered' : 'Awaiting Review'}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#1C2822] leading-snug">
                  {item.question}
                </h3>

                {item.answer ? (
                  <div
                    className={`mt-3.5 p-4 rounded-xl border ${
                      item.isVerifiedExpert
                        ? 'bg-[#EDF3EE] border-[#CFE0D2]'
                        : 'bg-[#FAF8F3] border-[#E5E0D3]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold mb-1">
                      {item.isVerifiedExpert ? (
                        <>
                          <BadgeCheck className="w-4 h-4 text-[#1B4332]" />
                          <span className="text-[#1B4332]">
                            Verified Expert Answer · {item.answeredBy} ({item.answeredRole})
                          </span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4 text-[#B45309]" />
                          <span className="text-[#92400E]">
                            General Educational / Volunteer Note · {item.answeredBy}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-[#1C2822] leading-relaxed">{item.answer}</p>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-[#5B6860]">
                    Queued for the next weekly guest dietitian / health volunteer review.
                  </p>
                )}

                <div className="mt-4 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onUpvote(item.id)}
                    aria-pressed={hasUpvoted}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      hasUpvoted
                        ? 'bg-[#EDF3EE] border-[#1B4332] text-[#1B4332]'
                        : 'bg-white border-[#D8D3C5] text-[#4A5850] hover:bg-[#FAF8F3]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    Helpful <span className="tabular-nums">({item.helpfulCount})</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Question Submission Form */}
        <div className="lg:col-span-5 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-[#EEEAE0]">
            <MessageSquarePlus className="w-5 h-5 text-[#1B4332]" />
            <div>
              <h3 className="font-display text-base font-bold text-[#1C2822]">
                Submit a Community Question
              </h3>
              <p className="text-xs text-[#5B6860]">
                Verified answers are published by administrators &amp; guest dietitians.
              </p>
            </div>
          </div>

          {!isSignedIn && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E5E0D3] flex items-center justify-between gap-3">
              <p className="text-xs text-[#4A5850]">
                Sign in with Google to sync your question to the public community queue, or submit locally as a guest.
              </p>
              <button
                type="button"
                onClick={onRequireSignIn}
                className="min-h-[38px] px-3 py-1.5 bg-[#1B4332] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="qa-name" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                First Name or Campus Role (Optional)
              </label>
              <input
                id="qa-name"
                type="text"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g., Asha · 2nd Year Hostel"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="qa-topic" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                Topic
              </label>
              <select
                id="qa-topic"
                value={questionTopic}
                onChange={(e) => setQuestionTopic(e.target.value as CommunityQuestion['topic'])}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              >
                <option value="Hostel & Budget">Hostel &amp; Budget</option>
                <option value="Energy & Focus">Energy &amp; Focus</option>
                <option value="Local Foods">Local Foods</option>
                <option value="Myths">Myths</option>
              </select>
            </div>

            <div>
              <label htmlFor="qa-question" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                Your Question
              </label>
              <textarea
                id="qa-question"
                rows={4}
                required
                maxLength={550}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Ask about hostel meals, exam energy, affordable swaps, or a food myth..."
                className="w-full p-3.5 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white resize-y"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-[#B45309]" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] px-4 py-2.5 bg-[#1B4332] hover:bg-[#143324] disabled:opacity-60 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Submitting...' : 'Submit Question'}
            </button>

            {submittedNotice && (
              <p
                className="text-xs font-medium text-[#1B4332] bg-[#EDF3EE] border border-[#CFE0D2] rounded-xl p-3"
                role="status"
              >
                Question added! Verified dietitian and volunteer answers are published by administrators.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
