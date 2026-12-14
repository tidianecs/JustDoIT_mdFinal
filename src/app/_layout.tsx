import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { ActivityIndicator, Platform, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { refreshPushToken } from "@/lib/notifications";

// show notifications even when the app is open (phones only, not the web)
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// navigator that waits for the saved session before showing screens
function RootNavigator() {
  const { loading, session } = useAuth();
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const userId = session?.user.id;

  // open the right screen from a notification (outside input: check it first)
  function openFrom(notification: Notifications.Notification) {
    const screen = notification.request.content.data?.screen;
    if (screen === "today") {
      router.push("/");
    }
  }

  // handle the tap that started the app, and the taps while it runs
  useEffect(() => {
    // wait until the screens exist (and no notifications on the web)
    if (loading || Platform.OS === "web") {
      return;
    }

    // 1. the app was closed and a notification tap started it
    const launch = Notifications.getLastNotificationResponse();
    if (launch) {
      openFrom(launch.notification);
    }

    // 2. the app is running and the user taps a notification
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      openFrom(response.notification);
    });

    // stop listening when this component is removed
    return () => {
      subscription.remove();
    };
  }, [loading]);

  // at each launch or sign in, send the current push token again
  useEffect(() => {
    if (userId) {
      refreshPushToken(userId);
    }
  }, [userId]);

  // show a spinner while the saved session is being read
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      {/* light icons on a dark screen, dark icons on a light screen */}
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}

// root of the app: the theme and auth providers wrap every screen
export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}