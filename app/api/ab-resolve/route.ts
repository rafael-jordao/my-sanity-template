// app/api/ab-resolve/route.ts

// This file is used only for test right now. I want to test the AB resolution logic
// separately from the middleware, to avoid complexity there.

// For now, the middleware approach seems to be faster (no extra network request),
// but this could be useful in other contexts as well.

import { NextRequest, NextResponse } from 'next/server';
import { sanityFetch } from '@/lib/sanity/fetch';
import {
  pickDocForSlug,
  type DocMeta,
} from '@/lib/statsig/resolvePageVariants';

type ABDocMeta = DocMeta & {
  slug: string;
  sharedSlug: string;
};

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;

  // sharedSlug is the public URL (e.g. "/")
  const sharedSlug = searchParams.get('slug') || '/';

  // anonId comes from the middleware
  const anonIdFromHeader = req.headers.get('x-anon-id') || undefined;

  const docs = await sanityFetch<ABDocMeta[]>({
    query: `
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
          },
          
        }
      }
    `,
    params: { shared: sharedSlug },
    revalidate: 60,
    tags: ['ab-test', `ab-test:${sharedSlug}`],
  });

  console.log('Docs: ', docs);

  if (!docs || docs.length === 0) {
    // No AB test configured for this slug
    return NextResponse.json({ chosen: null }, { status: 200 });
  }

  const chosenDoc = await pickDocForSlug(
    docs,
    anonIdFromHeader ? { userID: anonIdFromHeader } : undefined
  );

  return NextResponse.json(
    {
      chosen: {
        id: chosenDoc._id,
        type: chosenDoc._type,
        slug: chosenDoc?.slug, // real slug, e.g. "/_homeA"
        sharedSlug: chosenDoc?.sharedSlug, // public slug, e.g. "/"
        variantKey: chosenDoc.settings?.abTesting?.variantKey ?? null,
      },
    },
    { status: 200 }
  );
}
