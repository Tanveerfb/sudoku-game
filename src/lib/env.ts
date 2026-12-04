import { z } from 'zod';

/**
 * The environment (rules/web.md §RUNTIME). The site is a static export, so there is only a
 * client half: Supabase's URL and its publishable key, both safe in a browser (RLS guards the
 * data). Each variable is written out in full: Next.js inlines `process.env.NEXT_PUBLIC_*` at
 * build time and cannot see a dynamic lookup. See `.env.example` and `environment.md`.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(20),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

let cached: ClientEnv | undefined;

/** Parses the environment once; throws naming every missing or malformed variable, never a value. */
export function clientEnv(): ClientEnv {
  if (cached) return cached;
  const result = clientEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  if (!result.success) {
    const names = result.error.issues.map((i) => `${i.path.join('.')} (${i.message})`);
    throw new Error(`Environment is missing or malformed: ${names.join(', ')}. See .env.example.`);
  }
  cached = result.data;
  return cached;
}
