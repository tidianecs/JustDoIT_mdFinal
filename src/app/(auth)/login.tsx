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

// sign in screen
export default function Login() {
  const { signIn } = useAuth();
  const colors = lightColors;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // called when the user presses "Sign in"
  async function handleLogin() {
    // check the fields before calling the server
    if (email.trim() === "" || password === "") {
      setError("Please enter your email and password.");
      return;
    }

    setError(null);
    setSubmitting(true);
    const message = await signIn(email.trim(), password);
    setSubmitting(false);

    // on success the (auth) layout redirects by itself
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
        <Text style={[styles.title, { color: colors.primary }]}>JustDoIt</Text>
        <Text style={[styles.subtitle, { color: colors.subtext }]}>
          Sign in to keep your streak going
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
          placeholder="Password"
          placeholderTextColor={colors.placeholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* error message from the form or the server */}
        {error && <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>}

        {/* sign in button, disabled while waiting */}
        <Pressable
          style={[
            styles.button,
            { backgroundColor: colors.primary },
            submitting && styles.buttonDisabled,
          ]}
          onPress={handleLogin}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.primaryText }]}>Sign in</Text>
          )}
        </Pressable>

        {/* link to the sign up screen */}
        <Link href="/signup" style={[styles.link, { color: colors.primary }]}>
          No account yet? Create one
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
    fontSize: 34,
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