import React, { useState } from 'react';
import { Lock, Plus, Save, ShieldCheck } from 'lucide-react';
import { LOCAL_FOODS } from '../data/healthData';
import {
  CommunityFeedbackItem,
  CommunityQuestion,
  LanguageCode,
  ManagedContentItem,
} from '../types';

interface AdminDashboardProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  questions: CommunityQuestion[];
  feedbackList: CommunityFeedbackItem[];
  customPrices: Record<string, number>;
  managedItems: ManagedContentItem[];
  onSignIn: () => void;
  onPublishAnswer: (
    questionId: string,
    answer: string,
    answeredBy: string,
    answeredRole: string,
    isVerifiedExpert: boolean
  ) => Promise<void>;
  onUpdateFoodPrice: (foodId: string, newPrice: number) => Promise<void>;
  onPublishContent: (item: {
    contentType: ManagedContentItem['contentType'];
    title: string;
    subtitle: string;
    body: string;
    languageCode: LanguageCode;
  }) => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isSignedIn,
  isAdmin,
  userEmail,
  questions,
  feedbackList,
  customPrices,
  managedItems,
  onSignIn,
  onPublishAnswer,
  onUpdateFoodPrice,
  onPublishContent,
}) => {
  const [activeTab, setActiveTab] = useState<'qa' | 'prices' | 'content' | 'feedback'>('qa');
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerDraft, setAnswerDraft] = useState('');
  const [expertName, setExpertName] = useState('Dr. Kavitha Rao');
  const [expertRole, setExpertRole] = useState('Verified Guest Dietitian');
  const [isVerifiedExpert, setIsVerifiedExpert] = useState(true);

  const [priceDrafts, setPriceDrafts] = useState<Record<string, number>>({});
  const [contentType, setContentType] = useState<ManagedContentItem['contentType']>('weekly_tip');
  const [contentTitle, setContentTitle] = useState('');
  const [contentSubtitle, setContentSubtitle] = useState('');
  const [contentBody, setContentBody] = useState('');
  const [contentLang, setContentLang] = useState<LanguageCode>('en');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isSignedIn || !isAdmin) {
    return (
      <section id="admin-console" aria-labelledby="admin-heading" className="scroll-mt-20">
        <div className="bg-white border border-[#E3DFD3] rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3] flex items-center justify-center text-[#52796F] shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 id="admin-heading" className="font-display text-xl font-bold text-[#1C2822]">
                Administrator Content &amp; Moderation Console
              </h2>
              <p className="mt-1 text-sm text-[#4A5850] max-w-2xl">
                {!isSignedIn
                  ? 'Sign in with an authorized administrator Google account to manage ingredient cost estimates, weekly dietitian tips, verified Q&A responses, and educational content.'
                  : `Signed in as ${userEmail ?? 'guest'}. Only authorized administrators can edit published nutrition data or verify expert Q&A answers.`}
              </p>
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="mt-4 min-h-[44px] px-5 py-2 bg-[#1B4332] hover:bg-[#143324] text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  Admin Sign In with Google
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const showNotice = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleSaveAnswer = async (qId: string) => {
    if (!answerDraft.trim()) return;
    await onPublishAnswer(
      qId,
      answerDraft.trim(),
      expertName.trim() || 'Community Dietitian',
      expertRole.trim() || 'Verified Dietitian',
      isVerifiedExpert
    );
    setAnsweringId(null);
    setAnswerDraft('');
    showNotice('Expert response published to Ask a Nutritionist.');
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentTitle.trim()) return;
    await onPublishContent({
      contentType,
      title: contentTitle.trim(),
      subtitle: contentSubtitle.trim(),
      body: contentBody.trim(),
      languageCode: contentLang,
    });
    setContentTitle('');
    setContentSubtitle('');
    setContentBody('');
    showNotice('Educational content published to Firestore.');
  };

  return (
    <section id="admin-console" aria-labelledby="admin-heading" className="scroll-mt-20">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Administrator Access ({userEmail})</span>
          </div>
          <h2
            id="admin-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2822] mt-1"
          >
            Administrator Console
          </h2>
          <p className="mt-1 text-sm text-[#4A5850]">
            Publish verified expert answers, adjust local food cost estimates, and manage educational tips.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 bg-white border border-[#E3DFD3] rounded-xl">
          {[
            { id: 'qa', label: 'Expert Q&A' },
            { id: 'prices', label: 'Food Costs (₹)' },
            { id: 'content', label: 'Tips & Myths CMS' },
            { id: 'feedback', label: 'Feedback Log' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
                activeTab === tab.id ? 'bg-[#1B4332] text-white' : 'text-[#4A5850]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {statusMessage && (
        <p
          className="mb-4 p-3 rounded-xl bg-[#EDF3EE] border border-[#CFE0D2] text-xs font-semibold text-[#1B4332]"
          role="status"
        >
          {statusMessage}
        </p>
      )}

      {activeTab === 'qa' && (
        <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="font-display text-lg font-bold text-[#1C2822]">
            Community Question Queue ({questions.length})
          </h3>
          <div className="divide-y divide-[#EEEAE0]">
            {questions.map((q) => (
              <div key={q.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B6860]">
                  <span>
                    {q.author} · {q.topic} · {q.status === 'answered' ? 'Published Answer' : 'Needs Answer'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAnsweringId(answeringId === q.id ? null : q.id);
                      setAnswerDraft(q.answer ?? '');
                    }}
                    className="min-h-[36px] px-3 py-1 bg-[#FAF8F3] border border-[#D8D3C5] rounded-lg text-xs font-semibold text-[#1B4332] cursor-pointer"
                  >
                    {answeringId === q.id ? 'Cancel' : q.answer ? 'Edit Answer' : 'Write Expert Answer'}
                  </button>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#1C2822]">{q.question}</p>

                {answeringId === q.id && (
                  <div className="mt-3 p-4 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={expertName}
                        onChange={(e) => setExpertName(e.target.value)}
                        placeholder="Expert name"
                        className="min-h-[40px] px-3 py-1.5 text-xs bg-white border border-[#D8D3C5] rounded-lg"
                      />
                      <input
                        type="text"
                        value={expertRole}
                        onChange={(e) => setExpertRole(e.target.value)}
                        placeholder="Role (e.g., Guest Dietitian)"
                        className="min-h-[40px] px-3 py-1.5 text-xs bg-white border border-[#D8D3C5] rounded-lg"
                      />
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1C2822]">
                        <input
                          type="checkbox"
                          checked={isVerifiedExpert}
                          onChange={(e) => setIsVerifiedExpert(e.target.checked)}
                          className="accent-[#1B4332]"
                        />
                        Verified Expert Badge
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      value={answerDraft}
                      onChange={(e) => setAnswerDraft(e.target.value)}
                      placeholder="Write evidence-informed answer..."
                      className="w-full p-3 text-sm bg-white border border-[#D8D3C5] rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveAnswer(q.id)}
                      className="min-h-[42px] px-4 py-2 bg-[#1B4332] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Publish Answer
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'prices' && (
        <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#1C2822] mb-1">
            Editable Local Food Cost Estimates (₹)
          </h3>
          <p className="text-xs text-[#5B6860] mb-4">
            Adjust local market price estimates per serving. Updates appear immediately in Plate Check.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {LOCAL_FOODS.map((food) => {
              const current = priceDrafts[food.id] ?? customPrices[food.id] ?? food.approxCostInr;
              return (
                <div
                  key={food.id}
                  className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E3DFD3] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C2822] truncate">{food.name}</p>
                    <span className="text-xs text-[#5B6860]">{food.servingLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={current}
                      onChange={(e) =>
                        setPriceDrafts((p) => ({
                          ...p,
                          [food.id]: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      aria-label={`Price for ${food.name}`}
                      className="w-16 min-h-[38px] px-2 py-1 text-sm bg-white border border-[#D8D3C5] rounded-lg tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onUpdateFoodPrice(food.id, current);
                        showNotice(`Updated ${food.name} estimate to ₹${current}.`);
                      }}
                      className="min-h-[38px] px-2.5 bg-[#1B4332] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateContent}
            className="lg:col-span-6 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-[#1C2822]">
              Publish Weekly Tip or Educational Item
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value as ManagedContentItem['contentType'])}
                className="min-h-[42px] px-3 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
              >
                <option value="weekly_tip">Weekly Nutritionist Tip</option>
                <option value="myth_card">Myth / Fact Note</option>
                <option value="quiz_item">Quiz Reference</option>
              </select>
              <select
                value={contentLang}
                onChange={(e) => setContentLang(e.target.value as LanguageCode)}
                className="min-h-[42px] px-3 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
            <input
              type="text"
              required
              maxLength={140}
              value={contentTitle}
              onChange={(e) => setContentTitle(e.target.value)}
              placeholder="Headline or Tip Title"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
            />
            <input
              type="text"
              maxLength={200}
              value={contentSubtitle}
              onChange={(e) => setContentSubtitle(e.target.value)}
              placeholder="Author / Role or Action Step"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
            />
            <textarea
              rows={4}
              value={contentBody}
              onChange={(e) => setContentBody(e.target.value)}
              placeholder="Evidence-informed educational explanation..."
              className="w-full p-3.5 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl"
            />
            <button
              type="submit"
              className="min-h-[46px] px-5 py-2 bg-[#1B4332] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Publish Content
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
            <h3 className="font-display text-lg font-bold text-[#1C2822] mb-3">
              Published CMS Items ({managedItems.length})
            </h3>
            {managedItems.length === 0 ? (
              <p className="text-sm text-[#5B6860]">
                No custom CMS items published yet. Any new tips you publish here appear in Ask a Nutritionist.
              </p>
            ) : (
              <div className="divide-y divide-[#EEEAE0]">
                {managedItems.map((item) => (
                  <div key={item.id} className="py-3">
                    <span className="text-xs text-[#52796F] font-semibold">
                      {item.contentType} · {item.languageCode ?? 'en'} · {item.updatedAtLabel}
                    </span>
                    <p className="text-sm font-bold text-[#1C2822]">{item.title}</p>
                    {item.body && <p className="text-xs text-[#4A5850] mt-1">{item.body}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="bg-white border border-[#E3DFD3] rounded-2xl p-5 sm:p-6 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#1C2822] mb-3">
            Community Feedback Moderation Log
          </h3>
          <div className="divide-y divide-[#EEEAE0]">
            {feedbackList.map((fb) => (
              <div key={fb.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5B6860]">
                    {fb.authorName} · {fb.category} · {fb.createdAtLabel}
                  </p>
                  <p className="text-sm text-[#1C2822] mt-0.5">{fb.comment}</p>
                </div>
                <span className="text-xs font-bold text-[#D97706] tabular-nums shrink-0">
                  {fb.rating}/5
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
