'use server';

import { QueryParams } from 'sanity';
import { client } from './client';

type SanityFetchOptions = {
  query: string;
  params?: QueryParams;

  // Next.js data cache options (encapsulated)
  revalidate?: number | false; // default será 60
  tags?: string[];
};

export async function sanityFetch<T>({
  query,
  params = {},
  revalidate = 60,
  tags,
}: SanityFetchOptions): Promise<T> {
  try {
    // Monta o objeto options pro Next.js apenas se necessário
    const options: { next?: { revalidate?: number | false; tags?: string[] } } =
      {};

    if (revalidate !== undefined || tags?.length) {
      options.next = {};
      if (revalidate !== undefined) {
        options.next.revalidate = revalidate;
      }
      if (tags?.length) {
        options.next.tags = tags;
      }
    }

    return await client.fetch<T>(query, params, options);
  } catch (error) {
    console.error('[Sanity Fetch] Error:', error);

    throw new Error(
      `[Sanity Fetch] Query failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}
