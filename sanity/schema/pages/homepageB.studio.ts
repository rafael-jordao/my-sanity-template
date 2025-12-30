// Studio-only
import { definePage } from '../documents/page.studio';

export const homepageBType = definePage({
  name: 'homepageB',
  title: 'HomepageB',
  fields: [
    {
      name: 'content',
      title: 'Content',
      type: 'object',
      options: {
        collapsible: true,
      },
      fields: [
        { name: 'title', title: 'Title', type: 'string' },
      ],
    },
  ],
});
