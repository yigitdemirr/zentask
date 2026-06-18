/**
 * Entry route. The root layout handles redirects, but Expo Router needs an
 * index. We send people to the tabs; the layout bounces them to /login if
 * they aren't authenticated.
 */
import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/(tabs)" />;
}
