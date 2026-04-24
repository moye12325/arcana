"use client";

import { listSpreadDefinitions } from "@/lib/tarot/spreads";
import type { SpreadType } from "@/types";

type SpreadSelectorProps = {
  value: SpreadType;
  onChange: (spreadType: SpreadType) => void;
};

const spreads = listSpreadDefinitions();

export function SpreadSelector({ value, onChange }: SpreadSelectorProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {spreads.map((spread) => {
        const active = spread.type === value;

        return (
          <button
            className={`rounded-[24px] border p-5 text-left transition ${
              active
                ? "border-[#b8955a]/60 bg-[#2a1f4e]/70"
                : "border-white/10 bg-white/5 hover:border-[#b8955a]/35 hover:bg-white/10"
            }`}
            key={spread.type}
            onClick={() => onChange(spread.type)}
            type="button"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg text-[#f5f0e8]">{spread.name}</h3>
              <span className="text-xs uppercase tracking-[0.2em] text-[#b8955a]">
                {spread.cardCount} cards
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#c8bfa8]">{spread.description}</p>
          </button>
        );
      })}
    </div>
  );
}
