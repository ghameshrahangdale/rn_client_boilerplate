import { createNavigationContainerRef, NavigatorScreenParams } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Signup: undefined;
  AppInfo: undefined;
  ForgotPassword: undefined;
};

export type AppTabParamList = {
  Home: undefined;
  Account: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  Tabs: NavigatorScreenParams<AppTabParamList> | undefined;
  AppInfo: undefined;
  MyProfile: undefined;
  Support: undefined;
  AboutUs: undefined;
  PrivacyPolicy: undefined;
  Terms: undefined;
  Documentation: undefined;
};

export type AppRouteName = keyof AppStackParamList | keyof AppTabParamList;

export type AppStackNavProp = StackNavigationProp<AppStackParamList>;
export type AuthStackNavProp = StackNavigationProp<AuthStackParamList>;
export type AppTabNavProp = BottomTabNavigationProp<AppTabParamList>;

export const navigationRef = createNavigationContainerRef<
  AppStackParamList & AuthStackParamList
>();
