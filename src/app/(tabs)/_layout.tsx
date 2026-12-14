import { Redirect, Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { TodosProvider } from "@/context/TodosContext";

// the three tabs, only for signed in users
export default function TabsLayout() {
  const { session } = useAuth();

  // not signed in: go to the sign in screen
  if (!session) {
    return <Redirect href="/login" />;
  }

  // the tasks are shared by the Today and Streak tabs
  return (
    <TodosProvider>
      <Tabs screenOptions={{ tabBarActiveTintColor: "#216e39" }}>
        {/* today's tasks */}
        <Tabs.Screen
          name="index"
          options={{
            title: "Today",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="checkbox-outline" size={size} color={color as string} />
            ),
          }}
        />
        {/* the GitHub-like grid */}
        <Tabs.Screen
          name="streak"
          options={{
            title: "Streak",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="flame-outline" size={size} color={color as string} />
            ),
          }}
        />
        {/* the user's profile */}
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color as string} />
            ),
          }}
        />
      </Tabs>
    </TodosProvider>
  );
}