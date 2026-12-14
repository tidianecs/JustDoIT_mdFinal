import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "@/context/AuthContext";

// navigator that waits for the saved session before showing screens
function RootNavigator() {
  const { loading } = useAuth();

  // show a spinner while the saved session is being read
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#216e39" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

// root of the app: the auth provider wraps every screen
export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}