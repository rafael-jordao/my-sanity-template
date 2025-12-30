// sanity/lib/statsig/server.ts
import { cookies, headers } from 'next/headers';
import { randomUUID } from 'crypto';
import Statsig, { StatsigUser } from 'statsig-node';

let statsigInitialized = false;

export async function getStatsigServerClient() {
  if (!statsigInitialized) {
    const secret = process.env.STATSIG_SERVER_SECRET;

    if (!secret) {
      console.warn('[Statsig] STATSIG_SERVER_SECRET is not defined');
    } else {
      await Statsig.initialize(secret);
      statsigInitialized = true;
    }
  }

  return Statsig;
}

const ANON_COOKIE = 'anon_id';

export async function ensureAnonId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(ANON_COOKIE)?.value;
  if (existing) return existing;

  // Fallback – in theory middleware should always set it,
  // but we guard here to avoid crashes in edge cases (e.g. dev tools).
  return randomUUID();
}

export async function buildStatsigUser(
  extra?: Partial<StatsigUser>
): Promise<StatsigUser> {
  const anonId = await ensureAnonId();
  const h = await headers();

  const country = h.get('x-vercel-ip-country') ?? undefined;
  const userAgent = h.get('user-agent') ?? undefined;

  return {
    userID: anonId,
    country,
    userAgent,
    ...extra,
  };
}
