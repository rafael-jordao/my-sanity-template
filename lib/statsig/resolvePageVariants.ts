import type { StatsigUser } from 'statsig-node';
import { buildStatsigUser, getStatsigServerClient } from './server';

export type DocMeta = {
  _type: string;
  _id: string;
  slug?: string; // real slug (e.g. "/_homeA")
  sharedSlug?: string; // public slug (e.g. "/")

  settings?: {
    // Optional, but useful for AB routing + rewrites
    abTesting?: {
      experimentKey?: string;
      variantKey?: string;
    } | null;
  } | null;
};

/**
 * Given all docs for a slug, chooses which one should be rendered:
 * - if there's only 1 → returns itself
 * - if there are multiple + abTesting configured → uses Statsig to choose the variant
 *
 * extraUser: lets you override fields on the StatsigUser (e.g. userID from middleware).
 */
export async function pickDocForSlug(
  docMetas: DocMeta[],
  extraUser?: Partial<StatsigUser>
): Promise<DocMeta> {
  if (!docMetas.length) {
    throw new Error('[pickDocForSlug] docMetas is empty');
  }

  // If there's only 1 doc, no experiment -> return directly
  if (docMetas.length === 1) {
    return docMetas[0];
  }

  // Filter docs with experimentKey + variantKey configured
  const docsWithExperiment = docMetas.filter((d) => {
    const ab = d.settings?.abTesting;
    return ab?.experimentKey && ab?.variantKey;
  });

  // If no doc has abTesting configured, fallback to the first one
  if (!docsWithExperiment.length) {
    return docMetas[0];
  }

  // Assume all docs in this slug share the same experimentKey
  const experimentKey =
    docsWithExperiment[0].settings!.abTesting!.experimentKey!;
  console.log('[Statsig] Using experimentKey:', experimentKey);

  // All possible variants from Sanity (e.g. ["templateA", "templateB"])
  const variants = docsWithExperiment.map(
    (d) => d.settings!.abTesting!.variantKey!
  );

  const client = await getStatsigServerClient();

  // Build Statsig user, but allow override (e.g. userID from middleware)
  const user: StatsigUser = await buildStatsigUser(extraUser);

  const exp = await client.getExperiment(user, experimentKey);

  // Parameter "template" configured in Statsig:
  // Control: template = "templateA"
  // Test:    template = "templateB"
  const paramVariantRaw = exp.get<string>('template', variants[0]);

  // Make sure we end up with a valid variant key that exists in Sanity
  const chosenVariant = variants.includes(paramVariantRaw)
    ? paramVariantRaw
    : variants[0]; // safe fallback

  const chosenDoc =
    docsWithExperiment.find(
      (d) => d.settings!.abTesting!.variantKey === chosenVariant
    ) ?? docsWithExperiment[0];

  return chosenDoc;
}
