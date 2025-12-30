// lib/statsig/edge.ts
import { NextRequest } from 'next/server';

export type EdgeStatsigUser = {
  userID: string;
  country?: string;
  userAgent?: string;
};

export type EdgeDocMeta = {
  _id: string;
  _type: string;
  slug: string;
  sharedSlug: string;
  settings?: {
    abTesting?: {
      experimentKey?: string;
      variantKey?: string;
    } | null;
  } | null;
};

/**
 * Extracts a "Statsig user" from the request headers & anon cookie
 * Edge-safe equivalent of buildStatsigUser()
 */
export function getEdgeStatsigUser(
  req: NextRequest,
  anonId: string
): EdgeStatsigUser {
  const country = req.headers.get('x-vercel-ip-country') ?? undefined;
  const userAgent = req.headers.get('user-agent') ?? undefined;

  return {
    userID: anonId,
    country,
    userAgent,
  };
}

/**
 * Calls Statsig via HTTP to retrieve experiment configuration
 * Compatible with Edge runtime (no statsig-node usage)
 */
export async function getEdgeExperimentVariant(
  experimentKey: string,
  user: EdgeStatsigUser
): Promise<{ template?: string; groupName?: string }> {
  const apiKey =
    process.env.STATSIG_SERVER_SECRET || process.env.STATSIG_SERVER_API_KEY;

  if (!apiKey) {
    console.warn(
      '[Statsig] Missing STATSIG_SERVER_SECRET / STATSIG_SERVER_API_KEY'
    );
    return {};
  }

  const res = await fetch('https://api.statsig.com/v1/get_config', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'statsig-api-key': apiKey,
    },
    body: JSON.stringify({
      user,
      configName: experimentKey,
    }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text();
    console.error('[Statsig] get_config error:', res.status, text);
    return {};
  }

  const json = await res.json();

  // "template" param should exist in experiment config
  const template =
    json.value && typeof json.value['template'] === 'string'
      ? (json.value['template'] as string)
      : undefined;

  return {
    template,
    groupName: json.group_name,
  };
}

/**
 * Chooses the correct doc based on experiment results
 * Edge-safe equivalent of pickDocForSlug()
 */
export function pickDocForSlugEdge(
  docs: EdgeDocMeta[],
  statsigVariant: { template?: string; groupName?: string }
): EdgeDocMeta {
  if (!docs.length) {
    throw new Error('[pickDocForSlugEdge] docs is empty');
  }

  if (docs.length === 1) {
    return docs[0];
  }

  const docsWithExperiment = docs.filter((d) => {
    const ab = d.settings?.abTesting;
    return ab?.experimentKey && ab?.variantKey;
  });

  if (!docsWithExperiment.length) {
    return docs[0];
  }

  const variants = docsWithExperiment.map(
    (d) => d.settings!.abTesting!.variantKey!
  );

  const rawChosen = statsigVariant.template ?? statsigVariant.groupName;
  const chosenVariant =
    rawChosen && variants.includes(rawChosen) ? rawChosen : variants[0];

  const chosenDoc =
    docsWithExperiment.find(
      (d) => d.settings!.abTesting!.variantKey === chosenVariant
    ) ?? docsWithExperiment[0];

  return chosenDoc;
}
