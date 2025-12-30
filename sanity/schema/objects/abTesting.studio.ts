// sanity/schemas/objects/abTesting.ts
import { defineField, defineType } from 'sanity';

export const abTestingType = defineType({
  name: 'abTesting',
  title: 'A/B Testing',
  type: 'object',
  fields: [
    defineField({
      name: 'experimentKey',
      title: 'Experiment Key (Statsig)',
      type: 'string',
      description:
        'Name of the experiment in Statsig, e.g., home_template_experiment',
    }),
    defineField({
      name: 'variantKey',
      title: 'Variant Key',
      type: 'string',
      description:
        'Name of the variant/group in Statsig, e.g., templateA, templateB',
    }),
  ],
  options: {
    collapsible: true,
    collapsed: true,
  },
});
