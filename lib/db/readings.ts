import { createSupabaseAdminClient } from "@/lib/db";
import { hasSupabaseEnv } from "@/lib/env";
import type { Direction, DrawnCard, Reading, SpreadType } from "@/types";

type CreateReadingInput = {
  userId: string | null;
  question: string | null;
  direction: Direction;
  spreadType: SpreadType;
  cards: DrawnCard[];
  resultFree: string;
  resultFull: string | null;
  keyQuote: string;
};

type DbReadingRow = {
  id: string;
  user_id: string | null;
  question: string | null;
  direction: Direction;
  spread_type: SpreadType;
  cards: DrawnCard[];
  result_free: string | null;
  result_full: string | null;
  key_quote: string | null;
  is_public: boolean;
  share_token: string | null;
  created_at: string;
};

function mapDbReading(row: DbReadingRow): Reading {
  return {
    id: row.id,
    userId: row.user_id,
    question: row.question,
    direction: row.direction,
    spreadType: row.spread_type,
    cards: row.cards,
    resultFree: row.result_free,
    resultFull: row.result_full,
    keyQuote: row.key_quote,
    isPublic: row.is_public,
    shareToken: row.share_token,
    createdAt: row.created_at
  };
}

export async function createReadingRecord(input: CreateReadingInput): Promise<Reading | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("readings")
    .insert({
      user_id: input.userId,
      question: input.question,
      direction: input.direction,
      spread_type: input.spreadType,
      cards: input.cards,
      result_free: input.resultFree,
      result_full: input.resultFull,
      key_quote: input.keyQuote
    })
    .select("*")
    .single<DbReadingRow>();

  if (error) {
    throw error;
  }

  return mapDbReading(data);
}

export async function getReadingById(readingId: string): Promise<Reading | null> {
  if (!hasSupabaseEnv()) {
    return null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("readings")
    .select("*")
    .eq("id", readingId)
    .single<DbReadingRow>();

  if (error) {
    return null;
  }

  return mapDbReading(data);
}

export async function listReadingsByUser(userId: string, limit = 20): Promise<Reading[]> {
  if (!hasSupabaseEnv()) {
    return [];
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("readings")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<DbReadingRow[]>();

  if (error || !data) {
    return [];
  }

  return data.map(mapDbReading);
}
