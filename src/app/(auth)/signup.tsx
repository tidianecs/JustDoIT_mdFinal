import { useState } from "react";
import {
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
import { lightColors } from "@/lib/colors";

// create account screen
export default function Signup() {
  const { signUp } = useAuth();
  const colors = lightColors;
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
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Text style={[styles.title, { color: colors.primary }]}>Create account</Text>
        <Text style={[styles.subtitle, { color: colors.subtext }]}>
          Start your first streak today
        </Text>

        {/* email field */}
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          placeholder="Email"
          placeholderTextColor={colors.placeholder}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        {/* password field */}
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          placeholder="Password (6 characters min.)"
          placeholderTextColor={colors.placeholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* password confirmation field */}
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          placeholder="Confirm password"
          placeholderTextColor={colors.placeholder}
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />

        {/* error message from the form or the server */}
        {error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}

        {/* create account button, disabled while waiting */}
        <Pressable
          style={[
            styles.button,
            { backgroundColor: colors.primary },
            submitting && styles.buttonDisabled,
          ]}
          onPress={handleSignup}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.primaryText }]}>Create account</Text>
          )}
        </Pressable>

        {/* link back to the sign in screen */}
        <Link href="/login" style={[styles.link, { color: colors.primary }]}>
          Already have an account? Sign in
        </Link>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// layout styles (colors are set inline so they can follow the theme later)
const styles = StyleSheet.create({
  safe: {
    flex: 1,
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
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 16,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  error: {
    textAlign: "center",
  },
  button: {
    height: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    textAlign: "center",
    marginTop: 12,
  },
});