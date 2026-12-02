import React from 'react';
import { Sparkles } from 'lucide-react';

export default function CoutureDivider({ label }) {
  return (
    <div className="flex items-center justify-center gap-4 my-2">
      <div className="h-px flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-[#C89B3C]/65" />
      <div className="inline-flex items-center gap-2">
        <span className="w-1.5 h-1.5 rotate-45 bg-[#F1D58A]" />
        {label ? (
          <span className="font-crest text-[10px] uppercase tracking-[0.28em] font-semibold text-[#F1D58A]">
            {label}
          </span>
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-[#F1D58A]" />
        )}
        <span className="w-1.5 h-1.5 rotate-45 bg-[#F1D58A]" />
      </div>
      <div className="h-px flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-[#C89B3C]/65" />
    </div>
  );
}
