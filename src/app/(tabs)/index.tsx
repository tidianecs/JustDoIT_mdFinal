import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "@/context/AuthContext";

// today's tasks (the real list comes in step 3)
export default function Today() {
  const { session } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Today</Text>
      <Text style={styles.text}>Signed in as {session?.user.email}</Text>
    </View>
  );
}

// styles of the screen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#216e39",
  },
  text: {
    color: "#666666",
  },
});