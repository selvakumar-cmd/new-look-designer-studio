import React from 'react';
import { CUSTOMER_TITLES } from '../data/studioData';

/**
 * Clean 3-option honorific Title selector (Mr. / Ms. / Mrs.) used across booking and walk-in forms.
 */
export default function TitleToggle({ value, onChange, label = 'Title' }) {
  return (
    <div>
      <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
        {label}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {CUSTOMER_TITLES.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={`inline-flex items-center justify-center py-2 px-3 rounded-xl text-xs uppercase tracking-[0.14em] font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] border-[#F1D58A] shadow-md'
                  : 'bg-[#09090C] text-[#DED6C6] border-[#C89B3C]/35 hover:border-[#F1D58A]'
              }`}
            >
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
