import { getDeck } from "@/lib/tarot/deck";
import { getSpreadDefinition } from "@/lib/tarot/spreads";
import type { DrawCardsInput, DrawnCard } from "@/types";

function randomIndex(maxExclusive: number): number {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);

  return bytes[0] % maxExclusive;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const targetIndex = randomIndex(index + 1);
    [result[index], result[targetIndex]] = [result[targetIndex], result[index]];
  }

  return result;
}

function isReversed(): boolean {
  return randomIndex(2) === 1;
}

export function drawCards(input: DrawCardsInput): DrawnCard[] {
  const spread = getSpreadDefinition(input.spreadType);
  const deck = shuffle(getDeck()).slice(0, spread.cardCount);

  return deck.map((card, index) => ({
    id: card.id,
    slug: card.slug,
    name: card.name,
    nameEn: card.nameEn,
    isReversed: isReversed(),
    position: spread.positions[index],
    imagePath: card.imagePath
  }));
}
