function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  openAiApiKey: process.env.OPENAI_API_KEY,
  customModelBaseUrl: process.env.CUSTOM_MODEL_BASE_URL,
  customModelName: process.env.CUSTOM_MODEL_NAME ?? "qwen3.5-plus",
  customModelReasoningEffort: process.env.CUSTOM_MODEL_REASONING_EFFORT ?? "medium",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  stripePriceProMonthly: process.env.STRIPE_PRICE_PRO_MONTHLY,
  stripePriceProYearly: process.env.STRIPE_PRICE_PRO_YEARLY,
  stripePricePremiumMonthly: process.env.STRIPE_PRICE_PREMIUM_MONTHLY,
  stripePriceOneshot: process.env.STRIPE_PRICE_ONESHOT,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  upstashRedisRestUrl: process.env.UPSTASH_REDIS_REST_URL,
  upstashRedisRestToken: process.env.UPSTASH_REDIS_REST_TOKEN,
  publicUrl: process.env.NEXT_PUBLIC_URL ?? "http://localhost:3000"
};

export function hasSupabaseEnv() {
  return Boolean(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceRoleKey);
}

export const getSupabaseEnv = () => ({
  supabaseUrl: required("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY")
});

export const getRedisEnv = () => ({
  upstashRedisRestUrl: required("UPSTASH_REDIS_REST_URL"),
  upstashRedisRestToken: required("UPSTASH_REDIS_REST_TOKEN")
});

export const getAnthropicEnv = () => ({
  anthropicApiKey: required("ANTHROPIC_API_KEY")
});

export const getCustomModelEnv = () => ({
  openAiApiKey: required("OPENAI_API_KEY"),
  customModelBaseUrl: required("CUSTOM_MODEL_BASE_URL"),
  customModelName: process.env.CUSTOM_MODEL_NAME ?? "qwen3.5-plus",
  customModelReasoningEffort: process.env.CUSTOM_MODEL_REASONING_EFFORT ?? "medium"
});

export function hasCustomModelEnv() {
  return Boolean(env.openAiApiKey && env.customModelBaseUrl);
}

export function hasRedisEnv() {
  return Boolean(env.upstashRedisRestUrl && env.upstashRedisRestToken);
}

export const getStripeEnv = () => ({
  stripeSecretKey: required("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: required("STRIPE_WEBHOOK_SECRET"),
  stripePublishableKey: required("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"),
  stripePriceProMonthly: required("STRIPE_PRICE_PRO_MONTHLY"),
  stripePriceProYearly: required("STRIPE_PRICE_PRO_YEARLY"),
  stripePricePremiumMonthly: required("STRIPE_PRICE_PREMIUM_MONTHLY"),
  stripePriceOneshot: required("STRIPE_PRICE_ONESHOT")
});

export function hasStripeEnv() {
  return Boolean(
    env.stripeSecretKey &&
      env.stripeWebhookSecret &&
      env.stripePublishableKey &&
      env.stripePriceProMonthly &&
      env.stripePriceProYearly &&
      env.stripePricePremiumMonthly
  );
}
