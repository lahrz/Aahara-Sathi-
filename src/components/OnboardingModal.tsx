import React, { useState } from 'react';
import { X } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/healthData';
import { ActivityLevel, AgeGroup, FoodPreference, LanguageCode, UserProfile } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  initialProfile: UserProfile;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialProfile,
  onSave,
  onClose,
}) => {
  const [form, setForm] = useState<UserProfile>(initialProfile);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      name: form.name.trim() || 'Community Member',
      onboardingCompleted: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="bg-white border border-[#E3DFD3] rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EEEAE0]">
          <div>
            <p className="text-xs font-semibold text-[#52796F]">Personalize Aahara Saathi</p>
            <h2 id="onboarding-title" className="font-display text-2xl font-bold text-[#1C2822] mt-0.5">
              Quick Nutrition Preferences
            </h2>
            <p className="text-xs text-[#5B6860] mt-1">
              Share only what helps tailor your budget meals and screening context. Optional items can be skipped.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close onboarding"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4A5850] hover:bg-[#FAF8F3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onb-name" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                Name or Username (Optional)
              </label>
              <input
                id="onb-name"
                type="text"
                maxLength={60}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Asha"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="onb-age" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                Age Group
              </label>
              <select
                id="onb-age"
                value={form.ageGroup}
                onChange={(e) => setForm((p) => ({ ...p, ageGroup: e.target.value as AgeGroup }))}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              >
                <option value="child_teen">Child / Adolescent (under 18)</option>
                <option value="young_adult">Student / Young Adult (18–25)</option>
                <option value="adult">Adult (26–59)</option>
                <option value="older_adult">Older Adult (60+)</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1C2822] mb-2">
              Preferred Language
            </span>
            <div className="grid grid-cols-3 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = form.preferredLanguage === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, preferredLanguage: opt.code as LanguageCode }))}
                    className={`min-h-[44px] px-3 py-2 text-sm font-medium rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] border-[#1B4332] text-white'
                        : 'bg-[#FAF8F3] border-[#D8D3C5] text-[#1C2822] hover:bg-[#EDF3EE]'
                    }`}
                  >
                    {opt.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="onb-pref" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                Food Preference
              </label>
              <select
                id="onb-pref"
                value={form.foodPreference}
                onChange={(e) =>
                  setForm((p) => ({ ...p, foodPreference: e.target.value as FoodPreference }))
                }
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              >
                <option value="vegetarian">Vegetarian</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="non_vegetarian">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>

            <div>
              <label htmlFor="onb-activity" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
                Daily Activity Level
              </label>
              <select
                id="onb-activity"
                value={form.activityLevel}
                onChange={(e) =>
                  setForm((p) => ({ ...p, activityLevel: e.target.value as ActivityLevel }))
                }
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              >
                <option value="light">Light (mostly sitting / studying)</option>
                <option value="moderate">Moderate (walking / daily chores)</option>
                <option value="active">Active (sports / physical work)</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1C2822] mb-2">
              Approximate Daily Food Budget (₹)
            </span>
            <div className="flex flex-wrap gap-2">
              {[30, 50, 75, 100].map((amt) => {
                const active = form.dailyBudgetInr === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, dailyBudgetInr: amt }))}
                    className={`min-h-[44px] px-4 py-2 text-sm font-semibold rounded-xl border tabular-nums cursor-pointer ${
                      active
                        ? 'bg-[#1B4332] border-[#1B4332] text-white'
                        : 'bg-[#FAF8F3] border-[#D8D3C5] text-[#1C2822]'
                    }`}
                  >
                    ₹{amt}
                  </button>
                );
              })}
              <input
                type="number"
                min={15}
                max={1000}
                value={form.dailyBudgetInr}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    dailyBudgetInr: Math.max(15, Number(e.target.value) || 50),
                  }))
                }
                aria-label="Custom daily budget in rupees"
                className="w-24 min-h-[44px] px-3 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="onb-allergies" className="block text-xs font-semibold text-[#1C2822] mb-1.5">
              Dietary Restrictions or Allergies (Optional — skip if none)
            </label>
            <input
              id="onb-allergies"
              type="text"
              maxLength={180}
              value={form.dietaryRestrictions}
              onChange={(e) => setForm((p) => ({ ...p, dietaryRestrictions: e.target.value }))}
              placeholder="e.g., No peanuts, lactose-sensitive"
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#D8D3C5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332] focus:bg-white"
            />
          </div>

          <div className="pt-3 border-t border-[#EEEAE0] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onSave({ ...form, onboardingCompleted: true });
                onClose();
              }}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#5B6860] hover:text-[#1C2822] cursor-pointer"
            >
              Skip Optional Questions
            </button>

            <button
              type="submit"
              className="min-h-[48px] px-6 py-2.5 bg-[#1B4332] hover:bg-[#143324] text-white text-sm font-semibold rounded-xl cursor-pointer"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
