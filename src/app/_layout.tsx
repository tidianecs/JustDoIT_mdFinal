import { Stack } from "expo-router";

// root navigator of the whole app
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}