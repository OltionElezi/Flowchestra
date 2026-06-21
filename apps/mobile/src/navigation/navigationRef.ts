import { createNavigationContainerRef } from '@react-navigation/native';

export type RootStackParamList = {
  Tabs: undefined;
  Chat: { conversationId: string; title: string };
  Notifications: undefined;
};

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function navigate<T extends keyof RootStackParamList>(name: T, params?: RootStackParamList[T]): void {
  if (navigationRef.isReady()) {
    (navigationRef.navigate as unknown as (n: T, p?: RootStackParamList[T]) => void)(name, params);
  }
}
