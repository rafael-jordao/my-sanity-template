// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import {
  getEdgeStatsigUser,
  getEdgeExperimentVariant,
  pickDocForSlugEdge,
  type EdgeDocMeta,
} from '@/lib/statsig/edge';
import { sanityEdgeFetch } from './sanity/lib/sanityEdgeFetch';

const ANON_COOKIE = 'anon_id';

export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  // Skip internal/asset routes and already-resolved variant slugs
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/studio') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_') // avoid running AB on real variant slugs like /_homeA
  ) {
    return NextResponse.next();
  }

  // 1) Ensure anon_id (but only write cookie on the response we return)
  let anonId = req.cookies.get(ANON_COOKIE)?.value;
  const isNewAnon = !anonId;

  if (!anonId) {
    anonId = crypto.randomUUID();
  }

  // 2) Shared slug = public URL requested by the user
  const sharedSlug = pathname === '' ? '/' : pathname;

  // 3) Fetch docs that participate in AB tests for this sharedSlug
  const docMetas = await sanityEdgeFetch<EdgeDocMeta[]>(
    `
      *[
        settings.enableABTest == true &&
        settings.sharedSlug.current == $shared &&
        !(_id in path("drafts.**"))
      ]{
        _id,
        _type,
        "slug": settings.slug.current,
        "sharedSlug": settings.sharedSlug.current,
        settings{
          abTesting{
            experimentKey,
            variantKey
          }
        }
      }
    `,
    { shared: sharedSlug }
  );

  console.log('[middleware] AB-test docs for', sharedSlug, docMetas);

  // If there are no AB docs for this slug, just let the request continue normally
  if (!docMetas || docMetas.length === 0) {
    const res = NextResponse.next();
    if (isNewAnon && anonId) {
      res.cookies.set(ANON_COOKIE, anonId, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: true,
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return res;
  }

  // If only one doc, no real AB test -> always use that one
  if (docMetas.length === 1) {
    const chosen = docMetas[0];
    url.pathname = chosen.slug;

    const res = NextResponse.rewrite(url);
    if (isNewAnon && anonId) {
      res.cookies.set(ANON_COOKIE, anonId, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: true,
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    console.log(
      '[middleware] Only one AB doc for',
      sharedSlug,
      '→ rewriting to',
      chosen.slug
    );

    return res;
  }

  // Filter docs with proper abTesting config
  const docsWithExperiment = docMetas.filter((d) => {
    const ab = d.settings?.abTesting;
    return ab?.experimentKey && ab?.variantKey;
  });

  // If none have experimentKey/variantKey, fallback to first doc
  if (!docsWithExperiment.length) {
    const fallback = docMetas[0];
    url.pathname = fallback.slug;

    const res = NextResponse.rewrite(url);
    if (isNewAnon && anonId) {
      res.cookies.set(ANON_COOKIE, anonId, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: true,
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    console.warn(
      '[middleware] No docs with experimentKey/variantKey for',
      sharedSlug,
      '→ rewriting to',
      fallback.slug
    );

    return res;
  }

  // Assume all docs for this sharedSlug share the same experimentKey
  const experimentKey =
    docsWithExperiment[0].settings!.abTesting!.experimentKey!;

  // 4) Build Edge-safe Statsig user and fetch experiment config
  const statsigUser = getEdgeStatsigUser(req, anonId!);
  const statsigVariant = await getEdgeExperimentVariant(
    experimentKey,
    statsigUser
  );

  // 5) Choose the correct doc based on Statsig result
  const chosenDoc = pickDocForSlugEdge(docsWithExperiment, statsigVariant);

  console.log(
    '[middleware] chosen variant for',
    sharedSlug,
    '→ slug =',
    chosenDoc.slug,
    'variantKey =',
    chosenDoc.settings?.abTesting?.variantKey
  );

  // 6) Rewrite to the real slug of the chosen variant
  url.pathname = chosenDoc.slug;

  const res = NextResponse.rewrite(url);
  if (isNewAnon && anonId) {
    res.cookies.set(ANON_COOKIE, anonId, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
