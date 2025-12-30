// Studio-only
import { isUniqueAcrossAllPages } from '@/sanity/lib/isUniqueAcrossAllPages';
import { defineType } from 'sanity';

export const pageSettingsType = defineType({
  name: 'pageSettings',
  title: 'Page Settings',
  type: 'object',
  options: {
    collapsible: true,
    collapsed: false,
  },
  fields: [
    {
      name: 'title',
      title: 'Page Title (Internal)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      validation: (Rule) => Rule.required(),
      // options: {
      //   isUnique: isUniqueAcrossAllPages,
      // },
    },
    { name: 'seo', title: 'SEO', type: 'seo' },
    {
      name: 'header',
      title: 'Header',
      type: 'reference',
      to: [{ type: 'header' }],
    },
    {
      name: 'enableABTest',
      title: 'Enable A/B Test',
      initialValue: false,
      type: 'boolean',
      description: 'If true, this page participates in an A/B test.',
    },
    {
      name: 'sharedSlug',
      title: 'Shared Slug (Public URL)',
      type: 'slug',
      description:
        'Public slug used by A/B tests, e.g. "/" for homepage. The real slug stays in settings.slug.',
      hidden: ({ parent }) => !parent?.enableABTest,
    },
    {
      name: 'abTesting',
      title: 'A/B Testing',
      type: 'abTesting',
      hidden: ({ parent }) => !parent?.enableABTest,
    },
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current' },
    prepare({ title, slug }) {
      return { title, subtitle: `${slug}` };
    },
  },
});
