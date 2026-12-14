import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/context/AuthContext";

// screens for users who are not signed in
export default function AuthLayout() {
  const { session } = useAuth();

  // already signed in: go to the tasks
  if (session) {
    return <Redirect href="/" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}