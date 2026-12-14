import { View, Text, Pressable, StyleSheet } from "react-native";
import { useAuth } from "@/context/AuthContext";

// profile screen (the photo comes in step 5)
export default function Profile() {
  const { session, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.email}>{session?.user.email}</Text>

      {/* sign out, the (tabs) layout then redirects to /login */}
      <Pressable style={styles.button} onPress={signOut}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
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
    gap: 16,
  },
  email: {
    fontSize: 16,
    color: "#333333",
  },
  button: {
    backgroundColor: "#c0392b",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});