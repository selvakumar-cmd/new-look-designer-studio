import React from 'react';
import { User } from 'lucide-react';

const WEAR_OPTIONS = ['Female Wears', 'Male Wears', 'Kids Wears', "Pet's Wears"];

/**
 * Clean 4-option Wear Category selector pill bar used across booking and walk-in forms.
 */
export default function GenderToggle({ value, onChange, label = 'Select Category' }) {
  return (
    <div>
      <label className="block font-crest text-[10px] uppercase tracking-[0.16em] font-semibold text-[#C9C1B2] mb-1.5">
        {label}
      </label>
      <div className="grid grid-cols-2 gap-2.5">
        {WEAR_OPTIONS.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 sm:px-4 rounded-xl text-[11px] sm:text-xs uppercase tracking-[0.12em] font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#C89B3C] via-[#F1D58A] to-[#C89B3C] text-[#070709] border-[#F1D58A] shadow-md'
                  : 'bg-[#09090C] text-[#DED6C6] border-[#C89B3C]/35 hover:border-[#F1D58A]'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
