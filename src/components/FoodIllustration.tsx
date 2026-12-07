import React from 'react';
import { FoodCategory } from '../types';

interface FoodThumbProps {
  foodId: string;
  category: FoodCategory;
  size?: number;
}

export const FoodThumb: React.FC<FoodThumbProps> = ({ foodId, category, size = 36 }) => {
  switch (foodId) {
    case 'ragi-mudde':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#F1F5F9" />
          <ellipse cx="20" cy="26" rx="12" ry="5" fill="#CBD5E1" />
          <circle cx="20" cy="20" r="9.5" fill="#78523A" />
          <path d="M14 17C16 14 22 13 25 16" stroke="#9E7356" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'dosa':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#FEF3C7" />
          <path d="M9 27L20 11L31 27C27 29 13 29 9 27Z" fill="#D97706" />
          <path d="M12 26L20 14L28 26" stroke="#FCD34D" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'dal':
    case 'sambar':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#FEF9C3" />
          <path d="M9 19H31C31 25.5 26 30 20 30C14 30 9 25.5 9 19Z" fill="#64748B" />
          <ellipse cx="20" cy="19" rx="11" ry="4" fill={foodId === 'sambar' ? '#EA580C' : '#EAB308'} />
          <circle cx="17" cy="19" r="1.2" fill="#991B1B" />
          <circle cx="23" cy="18.5" r="1.2" fill="#15803D" />
        </svg>
      );
    case 'banana':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#FEF9C3" />
          <path d="M11 26C16 28 25 24 28 13C29 12 30 13 29 15C27 25 18 30 11 27.5C10 27 10 26 11 26Z" fill="#EAB308" />
          <path d="M27.5 13L29 11" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'palya':
    case 'drumstick-curry':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#DCFCE7" />
          <circle cx="16" cy="20" r="6" fill="#16A34A" />
          <circle cx="24" cy="19" r="5.5" fill="#15803D" />
          <circle cx="20" cy="23" r="5.5" fill="#22C55E" />
        </svg>
      );
    case 'egg':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#F1F5F9" />
          <ellipse cx="20" cy="20" rx="8" ry="10.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="20" cy="21" r="4" fill="#F59E0B" />
        </svg>
      );
    case 'curd':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="#E0F2FE" />
          <path d="M12 16H28L26 29H14L12 16Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
          <ellipse cx="20" cy="16" rx="8" ry="2.5" fill="#F8FAFC" stroke="#CBD5E1" />
          <circle cx="19" cy="16" r="1" fill="#16A34A" />
        </svg>
      );
    default: {
      const bg =
        category === 'staples'
          ? '#FEF3C7'
          : category === 'protein'
            ? '#E0F2FE'
            : category === 'greens'
              ? '#DCFCE7'
              : '#FCE7F3';
      const dot =
        category === 'staples'
          ? '#D97706'
          : category === 'protein'
            ? '#0284C7'
            : category === 'greens'
              ? '#15803D'
              : '#DB2777';
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill={bg} />
          <circle cx="20" cy="20" r="8" fill={dot} fillOpacity="0.85" />
          <circle cx="17.5" cy="17.5" r="2.2" fill="#FFFFFF" fillOpacity="0.65" />
        </svg>
      );
    }
  }
};

interface VisualPlateProps {
  selectedIds: string[];
  foodColors: { id: string; name: string; colorAccent: string }[];
}

export const VisualPlate: React.FC<VisualPlateProps> = ({ selectedIds, foodColors }) => {
  const activeFoods = foodColors.filter((f) => selectedIds.includes(f.id)).slice(0, 6);

  return (
    <div className="relative flex items-center justify-center">
      <svg
        viewBox="0 0 220 220"
        className="w-44 h-44 sm:w-48 sm:h-48"
        role="img"
        aria-label={`Your plate with ${selectedIds.length} foods selected`}
      >
        {/* Outer plate rim */}
        <circle cx="110" cy="110" r="102" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
        {/* Inner plate well */}
        <circle cx="110" cy="110" r="82" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />

        {activeFoods.length === 0 ? (
          <g>
            <circle
              cx="110"
              cy="110"
              r="54"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            <text
              x="110"
              y="106"
              textAnchor="middle"
              fill="#64748B"
              fontSize="12"
              fontWeight="600"
            >
              Empty Plate
            </text>
            <text
              x="110"
              y="124"
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="10"
            >
              Tap foods to add
            </text>
          </g>
        ) : (
          activeFoods.map((food, idx) => {
            const angle = (idx / activeFoods.length) * Math.PI * 2 - Math.PI / 2;
            const radius = activeFoods.length === 1 ? 0 : 42;
            const cx = 110 + Math.cos(angle) * radius;
            const cy = 110 + Math.sin(angle) * radius;
            const itemRadius = activeFoods.length === 1 ? 42 : activeFoods.length <= 3 ? 28 : 22;

            return (
              <g key={food.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={itemRadius}
                  fill={food.colorAccent}
                  fillOpacity="0.16"
                  stroke={food.colorAccent}
                  strokeWidth="2"
                />
                <circle cx={cx} cy={cy} r={itemRadius * 0.42} fill={food.colorAccent} />
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};
