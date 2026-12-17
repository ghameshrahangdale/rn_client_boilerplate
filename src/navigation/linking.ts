import { LinkingOptions } from '@react-navigation/native';
import { appConfig } from '../config/env';
import { AppStackParamList, AuthStackParamList } from './types';

export const linking: LinkingOptions<AppStackParamList & AuthStackParamList> = {
  prefixes: [`${appConfig.urlScheme}://`, appConfig.webLinkHost],
  config: {
    screens: {
      Login: 'login',
      Signup: 'signup',
      ForgotPassword: 'forgot-password',
      Tabs: {
        screens: {
          Home: 'home',
          Account: 'account',
          Settings: 'settings',
        },
      },
      MyProfile: 'profile',
      AppInfo: 'app-info',
      Support: 'support',
      AboutUs: 'about',
      PrivacyPolicy: 'privacy-policy',
      Terms: 'terms',
      Documentation: 'docs',
    },
  },
};
