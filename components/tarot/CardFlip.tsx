import type { DrawnCard } from "@/types";

type CardFlipProps = {
  card: DrawnCard;
};

export function CardFlip({ card }: CardFlipProps) {
  return (
    <div className="group [perspective:1200px]">
      <div className="relative h-[260px] rounded-[24px] transition duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
        <div className="absolute inset-0 rounded-[24px] border border-[#b8955a]/20 bg-[radial-gradient(circle_at_top,_rgba(184,149,90,0.22),_transparent_35%),linear-gradient(180deg,_#2a1f4e_0%,_#16112a_100%)] p-6 [backface-visibility:hidden]">
          <div className="flex h-full flex-col justify-between rounded-[18px] border border-[#b8955a]/10 p-4">
            <p className="text-xs uppercase tracking-[0.35em] text-[#b8955a]">Arcana</p>
            <div className="text-center">
              <p className="text-4xl text-[#f5f0e8]">✦</p>
              <p className="mt-3 text-sm uppercase tracking-[0.3em] text-[#c8bfa8]">Reveal</p>
            </div>
            <p className="text-center text-xs text-[#c8bfa8]">{card.position}</p>
          </div>
        </div>
        <div className="absolute inset-0 rounded-[24px] border border-white/10 bg-[#f5f0e8] p-6 text-[#16112a] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="flex h-full flex-col">
            <p className="text-xs uppercase tracking-[0.28em] text-[#6b5230]">{card.position}</p>
            <div className="mt-8 flex-1">
              <h3 className="text-2xl font-medium">{card.name}</h3>
              <p className="mt-2 text-sm text-[#6a6258]">{card.nameEn}</p>
            </div>
            <div
              className={`mt-6 inline-flex w-fit rounded-full px-3 py-1 text-xs uppercase tracking-[0.25em] ${
                card.isReversed ? "bg-[#2a1f4e] text-white" : "bg-[#e3d5be] text-[#5a4526]"
              }`}
            >
              {card.isReversed ? "逆位" : "正位"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
