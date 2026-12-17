import { AppRouteName } from '../navigation/types';

export interface FeatureConfig {
  icon: string;
  title: string;
  description: string;
  route?: AppRouteName;
}

export const FEATURES: FeatureConfig[] = [
  {
    icon: 'user',
    title: 'Profile',
    description: 'View and update your personal information',
    route: 'MyProfile',
  },
  {
    icon: 'lock',
    title: 'Security',
    description: 'Manage biometric lock and authentication options',
    route: 'Settings',
  },
  {
    icon: 'settings',
    title: 'Preferences',
    description: 'Customize appearance, themes, and app behavior',
    route: 'Settings',
  },
  {
    icon: 'help-circle',
    title: 'Support',
    description: 'Get help, contact support, or browse docs',
    route: 'Support',
  },
];
