import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { FormField } from "@/components/FormField";

// create account screen
export default function Signup() {
  const { signUp } = useAuth();
  const { colors } = useTheme();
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
        {/* logo and title */}
        <View style={[styles.logo, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="checkmark-done" size={32} color={colors.accent} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Create your account</Text>
        <Text style={[styles.subtitle, { color: colors.subtext }]}>
          Start your first streak today.
        </Text>

        {/* the form, in a bordered box */}
        <View style={[styles.box, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FormField
            label="Email"
            icon="mail-outline"
            colors={colors}
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <FormField
            label="Password"
            icon="lock-closed-outline"
            colors={colors}
            placeholder="6 characters minimum"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <FormField
            label="Confirm password"
            icon="lock-closed-outline"
            colors={colors}
            placeholder="Type it again"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
          />

          {/* error message from the form or the server */}
          {error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
              <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
            </View>
          )}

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
              <Text style={[styles.buttonText, { color: colors.primaryText }]}>
                Create account
              </Text>
            )}
          </Pressable>
        </View>

        {/* link back to the sign in screen, in its own box like on GitHub */}
        <View style={[styles.switchBox, { borderColor: colors.border }]}>
          <Text style={{ color: colors.subtext }}>Already have an account? </Text>
          <Link href="/login" style={[styles.link, { color: colors.accent }]}>
            Sign in
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// layout styles (colors are set inline so they follow the theme)
const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    marginTop: -8,
  },
  box: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 14,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  error: {
    flex: 1,
    fontSize: 14,
  },
  button: {
    height: 46,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  switchBox: {
    flexDirection: "row",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  link: {
    fontWeight: "600",
  },
});