import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "@/lib/supabase";

// result of asking the user for notifications
export type PushResult = {
  token: string | null;
  granted: boolean;
  canAskAgain: boolean;
  error: string | null;
};

// Android: the channel must exist before asking for the permission
export async function setupAndroidChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Daily reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

// ask Expo for this installation's push token
async function getToken(): Promise<string> {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    throw new Error("Missing EAS projectId in app.json");
  }
  const result = await Notifications.getExpoPushTokenAsync({ projectId: projectId });
  return result.data;
}

// called when the user turns reminders on: may show the system dialog
export async function askForPushToken(): Promise<PushResult> {
  // the web version cannot receive push notifications
  if (Platform.OS === "web") {
    return {
      token: null,
      granted: false,
      canAskAgain: false,
      error: "Reminders work in the mobile app, not in the browser.",
    };
  }

  // push notifications need a real phone, not a simulator
  if (!Device.isDevice) {
    return {
      token: null,
      granted: false,
      canAskAgain: false,
      error: "Push notifications only work on a real phone.",
    };
  }

  // channel first, then the permission
  await setupAndroidChannel();
  const permission = await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    return { token: null, granted: false, canAskAgain: permission.canAskAgain, error: null };
  }

  try {
    const token = await getToken();
    return { token: token, granted: true, canAskAgain: true, error: null };
  } catch {
    return {
      token: null,
      granted: true,
      canAskAgain: true,
      error: "Could not get a push token on this device.",
    };
  }
}

// save this phone's token on the user's profile
export async function savePushToken(userId: string, token: string) {
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, push_token: token, updated_at: new Date().toISOString() });

  if (error) {
    return "Could not save your reminder settings.";
  }
  return null;
}

// remove the token: no more pushes for this user on this phone
export async function removePushToken(userId: string) {
  await supabase
    .from("profiles")
    .upsert({ id: userId, push_token: null, updated_at: new Date().toISOString() });
}

// at each launch: if reminders are on, send the current token again (it can change)
export async function refreshPushToken(userId: string) {
  // the web version has no push token
  if (Platform.OS === "web") {
    return;
  }

  try {
    // reminders off for this user: do nothing
    const { data } = await supabase
      .from("profiles")
      .select("push_token")
      .eq("id", userId)
      .maybeSingle();
    if (!data || !data.push_token) {
      return;
    }

    // never show a dialog here, only check the current permission
    if (!Device.isDevice) {
      return;
    }
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) {
      return;
    }

    await setupAndroidChannel();
    const token = await getToken();
    if (token !== data.push_token) {
      await savePushToken(userId, token);
    }
  } catch {
    // not critical: the next launch will try again
  }
}