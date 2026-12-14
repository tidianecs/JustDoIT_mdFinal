import { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Linking,
  Platform,
  StyleSheet,
  ScrollView,
  Switch,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { File, Paths } from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { askForPushToken, savePushToken, removePushToken } from "@/lib/notifications";
import { useTheme } from "@/context/ThemeContext";

// profile screen: photo, settings and sign out
export default function Profile() {
  const { session, signOut } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const email = session?.user.email ?? "";
  const userId = session?.user.id ?? "";

  // one storage key per user, so another account never sees this photo
  const avatarKey = `avatar-${userId}`;

  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [remindersOn, setRemindersOn] = useState(false);
  const [savingReminder, setSavingReminder] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  // read the saved photo path once, when the screen opens
  useEffect(() => {
    async function restore() {
      try {
        const saved = await AsyncStorage.getItem(avatarKey);
        if (!saved) {
          return;
        }
        // web: the photo is saved as text, there is no file to check
        if (Platform.OS === "web") {
          setAvatarUri(saved);
          return;
        }
        // phone: keep it only if the file still exists
        if (new File(saved).exists) {
          setAvatarUri(saved);
        }
      } catch {
        setNotice("Could not load your photo.");
      }
    }
    restore();
  }, [avatarKey]);

  // read whether reminders are on (a token is saved on the profile)
  useEffect(() => {
    async function loadReminder() {
      const { data } = await supabase
        .from("profiles")
        .select("push_token")
        .eq("id", userId)
        .maybeSingle();
      setRemindersOn(!!data?.push_token);
    }
    if (userId) {
      loadReminder();
    }
  }, [userId]);

  // copy the temporary photo into the app's documents, then save its path
  async function savePhoto(tempUri: string) {
    try {
      // web: no file system, the browser gives the photo as text, save it directly
      if (Platform.OS === "web") {
        await AsyncStorage.setItem(avatarKey, tempUri);
        setAvatarUri(tempUri);
        setNotice(null);
        return;
      }

      const source = new File(tempUri);
      const target = new File(Paths.document, `avatar-${Date.now()}${source.extension}`);
      await source.copy(target);

      // delete the previous photo file, it is not used anymore
      if (avatarUri) {
        const old = new File(avatarUri);
        if (old.exists) {
          old.delete();
        }
      }

      await AsyncStorage.setItem(avatarKey, target.uri);
      setAvatarUri(target.uri);
      setNotice(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setNotice("Could not save the photo. Please try again.");
    }
  }

  // pick a photo from the library (no permission needed)
  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    // the user closed the picker: not an error, do nothing
    if (result.canceled) {
      return;
    }
    await savePhoto(result.assets[0].uri);
  }

  // take a photo with the camera (permission asked now, when the user taps)
  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    // refused: explain, and offer Settings when the dialog cannot appear again
    if (!permission.granted) {
      if (permission.canAskAgain) {
        setNotice("Taking a photo needs the camera.");
        setShowSettings(false);
      } else {
        setNotice("Camera access is off. You can turn it on in Settings.");
        setShowSettings(true);
      }
      return;
    }

    setNotice(null);
    setShowSettings(false);

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    // the user closed the camera: not an error, do nothing
    if (result.canceled) {
      return;
    }
    await savePhoto(result.assets[0].uri);
  }

  // remove the photo file and its saved path
  async function removePhoto() {
    try {
      // phone only: delete the photo file
      if (avatarUri && Platform.OS !== "web") {
        const old = new File(avatarUri);
        if (old.exists) {
          old.delete();
        }
      }
      await AsyncStorage.removeItem(avatarKey);
      setAvatarUri(null);
      Haptics.selectionAsync();
    } catch {
      setNotice("Could not remove the photo.");
    }
  }

  // turn the daily reminder on or off (the permission is asked here, in context)
  async function toggleReminders(value: boolean) {
    setSavingReminder(true);

    if (value) {
      const result = await askForPushToken();

      if (!result.granted) {
        // refused: explain, and offer Settings when the dialog cannot appear again
        if (result.error) {
          setNotice(result.error);
          setShowSettings(false);
        } else if (result.canAskAgain) {
          setNotice("Reminders need notifications to be allowed.");
          setShowSettings(false);
        } else {
          setNotice("Notifications are off for this app. You can turn them on in Settings.");
          setShowSettings(true);
        }
      } else if (!result.token) {
        setNotice(result.error ?? "Could not turn on reminders.");
        setShowSettings(false);
      } else {
        const message = await savePushToken(userId, result.token);
        if (message) {
          setNotice(message);
        } else {
          setRemindersOn(true);
          setNotice(null);
          Haptics.selectionAsync();
        }
      }
    } else {
      await removePushToken(userId);
      setRemindersOn(false);
      Haptics.selectionAsync();
    }

    setSavingReminder(false);
  }

  // switch between light and dark, with a small vibration
  function handleTheme() {
    toggleTheme();
    Haptics.selectionAsync();
  }

  // ask the server to send a real push to me in 10 seconds
  async function sendTestReminder() {
    if (sendingTest) {
      return;
    }
    setSendingTest(true);
    setShowSettings(false);

    const { error } = await supabase.functions.invoke("send-reminder", {
      body: { mode: "test", delaySeconds: 10 },
    });

    setSendingTest(false);

    if (error) {
      setNotice("Could not send the test reminder. Check your connection.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else {
      setNotice("Test reminder on its way! Close the app: it arrives in about 10 seconds.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      {/* the photo, or the first letter of the email */}
      <View style={styles.header}>
        {avatarUri ? (
          <Image
            source={{ uri: avatarUri }}
            style={[styles.avatar, { borderColor: colors.border }]}
            contentFit="cover"
          />
        ) : (
          <View
            style={[
              styles.avatar,
              styles.placeholder,
              { backgroundColor: colors.primarySoft, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.initial, { color: colors.accent }]}>
              {email.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={[styles.email, { color: colors.text }]}>{email}</Text>
      </View>

      {/* photo buttons */}
      <View style={styles.row}>
        <Pressable
          style={[styles.smallButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={pickPhoto}
        >
          <Ionicons name="images-outline" size={17} color={colors.text} />
          <Text style={[styles.smallButtonText, { color: colors.text }]}>Choose photo</Text>
        </Pressable>
        <Pressable
          style={[styles.smallButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={takePhoto}
        >
          <Ionicons name="camera-outline" size={17} color={colors.text} />
          <Text style={[styles.smallButtonText, { color: colors.text }]}>Take photo</Text>
        </Pressable>
      </View>

      {/* remove, only when there is a photo */}
      {avatarUri && (
        <Pressable onPress={removePhoto} style={styles.removeRow}>
          <Ionicons name="close-circle-outline" size={16} color={colors.danger} />
          <Text style={[styles.link, { color: colors.danger }]}>Remove photo</Text>
        </Pressable>
      )}

      {/* message when something was refused, failed or was sent */}
      {notice && (
        <View style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.noticeRow}>
            <Ionicons name="information-circle-outline" size={18} color={colors.subtext} />
            <Text style={[styles.noticeText, { color: colors.text }]}>{notice}</Text>
          </View>
          {showSettings && (
            <Pressable onPress={() => Linking.openSettings()}>
              <Text style={[styles.link, { color: colors.accent }]}>Open Settings</Text>
            </Pressable>
          )}
        </View>
      )}

      {/* settings, grouped in one box like on GitHub */}
      <Text style={[styles.sectionLabel, { color: colors.subtext }]}>PREFERENCES</Text>
      <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {/* daily reminder switch */}
        <View style={styles.item}>
          <Ionicons name="notifications-outline" size={20} color={colors.subtext} />
          <View style={styles.itemTextBox}>
            <Text style={[styles.itemTitle, { color: colors.text }]}>Daily reminder</Text>
            <Text style={[styles.itemText, { color: colors.subtext }]}>
              In the evening, if no task is done yet
            </Text>
          </View>
          <Switch
            value={remindersOn}
            onValueChange={toggleReminders}
            disabled={savingReminder}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </View>

        {/* test button, only when reminders are on */}
        {remindersOn && (
          <Pressable
            style={[styles.item, styles.itemBorder, { borderTopColor: colors.border }]}
            onPress={sendTestReminder}
            disabled={sendingTest}
          >
            <Ionicons name="paper-plane-outline" size={20} color={colors.subtext} />
            <View style={styles.itemTextBox}>
              <Text style={[styles.itemTitle, { color: colors.text }]}>Send test reminder</Text>
              <Text style={[styles.itemText, { color: colors.subtext }]}>
                Arrives in about 10 seconds
              </Text>
            </View>
            {sendingTest ? (
              <ActivityIndicator color={colors.subtext} />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.subtext} />
            )}
          </Pressable>
        )}

        {/* dark mode switch */}
        <View style={[styles.item, styles.itemBorder, { borderTopColor: colors.border }]}>
          <Ionicons name="moon-outline" size={20} color={colors.subtext} />
          <View style={styles.itemTextBox}>
            <Text style={[styles.itemTitle, { color: colors.text }]}>Dark mode</Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={handleTheme}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        </View>
      </View>

      {/* sign out, the (tabs) layout then redirects to /login */}
      <Text style={[styles.sectionLabel, { color: colors.subtext }]}>ACCOUNT</Text>
      <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Pressable style={styles.item} onPress={signOut}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={[styles.itemTitle, { color: colors.danger }]}>Sign out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// layout styles (colors are set inline so they follow the theme)
const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 12,
  },
  header: {
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1,
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  initial: {
    fontSize: 40,
    fontWeight: "700",
  },
  email: {
    fontSize: 17,
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  smallButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  smallButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
  removeRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  link: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  notice: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  noticeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
    marginTop: 8,
    marginLeft: 4,
  },
  group: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    minHeight: 54,
  },
  itemBorder: {
    borderTopWidth: 1,
  },
  itemTextBox: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 16,
  },
  itemText: {
    fontSize: 12,
  },
});