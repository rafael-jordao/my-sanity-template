import groq from 'groq';
import { GROQPageSettingsQuery } from '../fragments/pageSettings';

export const GROQHomepageBQuery = groq`
  *[_type == "homepageB" && _id == $id][0]{
  ${GROQPageSettingsQuery},
    content {
      title,
      description,
    }
  }
`;
