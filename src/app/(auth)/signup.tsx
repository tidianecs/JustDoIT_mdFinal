import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { useAuth } from "@/context/AuthContext";

// create account screen
export default function Signup() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // called when the user presses "Create account"
  async function handleSignup() {
    // check the fields before calling the server
    if (email.trim() === "" || password === "") {
      setError("Please fill in every field.");
      return;
    }
    if (password.length < 6) {
      setError("The password must have at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords are not the same.");
      return;
    }

    setError(null);
    setSubmitting(true);
    const message = await signUp(email.trim(), password);
    setSubmitting(false);

    // on success the user is signed in and the (auth) layout redirects
    if (message) {
      setError(message);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Start your first streak today</Text>

        {/* email field */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        {/* password field */}
        <TextInput
          style={styles.input}
          placeholder="Password (6 characters min.)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* password confirmation field */}
        <TextInput
          style={styles.input}
          placeholder="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />

        {/* error message from the form or the server */}
        {error && <Text style={styles.error}>{error}</Text>}

        {/* create account button, disabled while waiting */}
        <Pressable
          style={[styles.button, submitting && styles.buttonDisabled]}
          onPress={handleSignup}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Create account</Text>
          )}
        </Pressable>

        {/* link back to the sign in screen */}
        <Link href="/login" style={styles.link}>
          Already have an account? Sign in
        </Link>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// styles of the screen
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#216e39",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#666666",
    textAlign: "center",
    marginBottom: 16,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  error: {
    color: "#c0392b",
    textAlign: "center",
  },
  button: {
    height: 48,
    backgroundColor: "#216e39",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    color: "#216e39",
    textAlign: "center",
    marginTop: 12,
  },
});