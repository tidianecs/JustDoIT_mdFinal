import { createClient } from "npm:@supabase/supabase-js@2";

// keys given by Supabase to every Edge Function (never sent to the app)
const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

// password shared with the cron job, so only the cron can run the daily mode
const cronSecret = Deno.env.get("CRON_SECRET") ?? "";

// one push message, in the format of the Expo push service
type PushMessage = {
  to: string;
  title: string;
  body: string;
  data: { screen: string };
  channelId: string;
  sound: string;
};

// build a push message: short text for the person, a small reference for the app
function buildMessage(token: string, title: string, body: string): PushMessage {
  return {
    to: token,
    title: title,
    body: body,
    data: { screen: "today" },
    channelId: "reminders",
    sound: "default",
  };
}

// answer the caller with JSON
function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: { "Content-Type": "application/json" },
  });
}

// send the messages to Expo, and delete tokens of uninstalled apps
async function sendPushes(admin: any, messages: PushMessage[], userIds: string[]) {
  if (messages.length === 0) {
    return { sent: 0 };
  }

  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    return { sent: 0, error: `Expo answered HTTP ${response.status}` };
  }

  // one ticket per message: "ok" means accepted by Expo, not delivered
  const result = await response.json();
  const tickets = result.data ?? [];

  for (let i = 0; i < tickets.length; i++) {
    const ticket = tickets[i];
    if (ticket.status === "error" && ticket.details?.error === "DeviceNotRegistered") {
      await admin.from("profiles").update({ push_token: null }).eq("id", userIds[i]);
    }
  }

  return { sent: messages.length, tickets: tickets };
}

Deno.serve(async (req) => {
  // admin client: can read every profile (used only on the server)
  const admin = createClient(supabaseUrl, serviceKey);

  // read the body sent by the caller, if any
  let body: { mode?: string; delaySeconds?: number } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  // ---- daily mode: called by the cron every evening ----
  if (body.mode === "daily") {
    if (cronSecret === "" || req.headers.get("x-cron-secret") !== cronSecret) {
      return json({ error: "Not allowed" }, 401);
    }

    // users who turned the reminder on
    const { data: profiles } = await admin
      .from("profiles")
      .select("id, push_token")
      .not("push_token", "is", null);

    // users who already completed a task today (day starts at 00:00 UTC, Dakar time)
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const { data: doneRows } = await admin
      .from("todos")
      .select("user_id")
      .eq("done", true)
      .gte("done_at", startOfDay.toISOString());

    const doneUsers = new Set((doneRows ?? []).map((row: any) => row.user_id));

    // remind only the users who did nothing today
    const targets = (profiles ?? []).filter((p: any) => !doneUsers.has(p.id));
    const messages = targets.map((p: any) =>
      buildMessage(p.push_token, "Don't break your streak 🔥", "You haven't completed a task today.")
    );

    const result = await sendPushes(admin, messages, targets.map((p: any) => p.id));
    return json(result);
  }

  // ---- test mode: called by the app, only for the signed in user ----
  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  // find who is calling from their session
  const { data: userData, error } = await userClient.auth.getUser();
  if (error || !userData.user) {
    return json({ error: "Not signed in" }, 401);
  }
  const userId = userData.user.id;

  // this user's token
  const { data: profile } = await admin
    .from("profiles")
    .select("push_token")
    .eq("id", userId)
    .maybeSingle();

  if (!profile || !profile.push_token) {
    return json({ error: "Reminders are off for this user" }, 400);
  }

  // wait a few seconds (max 15) so the user can close the app during the demo
  const delay = Math.min(Math.max(Number(body.delaySeconds ?? 0), 0), 15);

  // answer the app now, and send the push in the background
  const task = (async () => {
    await new Promise((resolve) => setTimeout(resolve, delay * 1000));
    await sendPushes(
      admin,
      [buildMessage(profile.push_token, "Test reminder 🔥", "This is how your daily streak reminder looks.")],
      [userId]
    );
  })();
  // @ts-ignore EdgeRuntime exists on Supabase servers
  EdgeRuntime.waitUntil(task);

  return json({ queued: true, delaySeconds: delay });
});