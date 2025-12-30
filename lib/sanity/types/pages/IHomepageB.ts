import { IPageSettings } from '../config/IPageSettings';

export interface IHomepageB extends IPageSettings {
  content: {
    title?: string;
  };
}
