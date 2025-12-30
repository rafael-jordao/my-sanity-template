/**
 * Lightweight GROQ fetch for Sanity that works in the Edge runtime.
 *
 * - Calls the Sanity HTTP API directly (no Sanity client)
 * - Supports GROQ params (`$key`) via querystring
 * - Returns only `result` typed as <T>
 * - Uses Edge caching: reuse response for up to 60s per region
 *
 * Designed for middleware / edge routes where speed and compatibility matter.
 */
export async function sanityEdgeFetch<T>(
  groqQuery: string,
  params: Record<string, any> = {},
  revalidate = 600 // 10 minutes
): Promise<T> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
  const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-01-01';

  if (!projectId || !dataset) {
    console.error(
      '[middleware] Missing NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET'
    );
    return [] as T;
  }

  const url = new URL(
    `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`
  );

  url.searchParams.set('query', groqQuery);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  }

  const res = await fetch(url.toString(), {
    cache: 'force-cache',
    next: { revalidate: revalidate },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(
      '[middleware] sanityEdgeFetch error:',
      res.status,
      res.statusText,
      text
    );
    return [] as T;
  }

  const json = await res.json();
  return (json.result ?? []) as T;
}
