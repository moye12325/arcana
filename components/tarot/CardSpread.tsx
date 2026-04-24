import { CardFlip } from "@/components/tarot/CardFlip";
import type { DrawnCard } from "@/types";

type CardSpreadProps = {
  cards: DrawnCard[];
};

export function CardSpread({ cards }: CardSpreadProps) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <CardFlip card={card} key={`${card.slug}-${card.position}`} />
      ))}
    </div>
  );
}
