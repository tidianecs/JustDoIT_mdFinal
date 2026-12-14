import { Redirect, Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { TodosProvider } from "@/context/TodosContext";
import { useTheme } from "@/context/ThemeContext";

// the three tabs, only for signed in users
export default function TabsLayout() {
  const { session } = useAuth();
  const { colors } = useTheme();

  // not signed in: go to the sign in screen
  if (!session) {
    return <Redirect href="/login" />;
  }

  // the tasks are shared by the Today and Streak tabs
  return (
    <TodosProvider>
      <Tabs
        screenOptions={{
          // header colors
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "600" },
          headerShadowVisible: false,
          // tab bar colors
          tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
          tabBarActiveTintColor: colors.text,
          tabBarInactiveTintColor: colors.subtext,
          tabBarLabelStyle: { fontSize: 11, fontWeight: "500" },
        }}
      >
        {/* today's tasks (filled icon when the tab is open) */}
        <Tabs.Screen
          name="index"
          options={{
            title: "Today",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? "checkbox" : "checkbox-outline"}
                size={size}
                color={color as string}
              />
            ),
          }}
        />
        {/* the GitHub-like grid */}
        <Tabs.Screen
          name="streak"
          options={{
            title: "Streak",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? "flame" : "flame-outline"}
                size={size}
                color={color as string}
              />
            ),
          }}
        />
        {/* the user's profile */}
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={size}
                color={color as string}
              />
            ),
          }}
        />
      </Tabs>
    </TodosProvider>
  );
}