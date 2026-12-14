import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTodos } from "@/context/TodosContext";
import { TaskRow } from "@/components/TaskRow";
import { useTheme } from "@/context/ThemeContext";
import { toDayKey, todayKey } from "@/lib/dates";
import type { Todo } from "@/lib/types";

// the Today tab: tasks to do and tasks done today
export default function Today() {
  const {
    todos,
    loading,
    error,
    refreshing,
    refreshError,
    retry,
    refresh,
    addTodo,
    toggleTodo,
    deleteTodo,
  } = useTodos();
  const { colors } = useTheme();
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);

  // keep tasks not done yet, and tasks done today
  const today = todayKey();
  const pending = todos.filter((t) => !t.done);
  const doneToday = todos.filter(
    (t) => t.done && t.done_at !== null && toDayKey(new Date(t.done_at)) === today
  );
  const visible = [...pending, ...doneToday];
  const total = visible.length;

  // today's date, written for people
  const dateLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  // add a new task from the input
  async function handleAdd() {
    const clean = title.trim();
    if (clean === "" || adding) {
      return;
    }
    setAdding(true);
    const message = await addTodo(clean);
    setAdding(false);

    if (message) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", message);
    } else {
      setTitle("");
    }
  }

  // check or uncheck a task, with a vibration in the hand
  async function handleToggle(todo: Todo) {
    const message = await toggleTodo(todo);

    if (message) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", message);
      return;
    }

    // the task was not done before: a goal is reached
    if (!todo.done) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.selectionAsync();
    }
  }

  // delete the task and show an error if it failed
  async function confirmDelete(todo: Todo) {
    const message = await deleteTodo(todo.id);
    if (message) {
      Alert.alert("Error", message);
    }
  }

  // ask before deleting, a deletion cannot be undone
  function handleDelete(todo: Todo) {
    // web: Alert buttons do not exist in the browser, use its own dialog
    if (Platform.OS === "web") {
      if (window.confirm(`Delete "${todo.title}"? This cannot be undone.`)) {
        confirmDelete(todo);
      }
      return;
    }

    Alert.alert("Delete task", `Delete "${todo.title}"? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => confirmDelete(todo),
      },
    ]);
  }

  // 1. first load: full screen spinner
  if (loading) {
    return (
      <View style={[styles.centre, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  // 2. first load failed: message and retry
  if (error) {
    return (
      <View style={[styles.centre, { backgroundColor: colors.background }]}>
        <Ionicons name="cloud-offline-outline" size={44} color={colors.subtext} />
        <Text style={[styles.errorText, { color: colors.text }]}>{error}</Text>
        <Pressable style={[styles.button, { backgroundColor: colors.primary }]} onPress={retry}>
          <Text style={[styles.buttonText, { color: colors.primaryText }]}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  // 3. and 4. the list, or the empty message
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* date and progress of the day */}
      <View style={styles.top}>
        <Text style={[styles.date, { color: colors.subtext }]}>{dateLabel.toUpperCase()}</Text>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.progressRow}>
            <Text style={[styles.progressTitle, { color: colors.text }]}>Today's progress</Text>
            <Text style={[styles.progressCount, { color: colors.subtext }]}>
              {doneToday.length} of {total}
            </Text>
          </View>

          {/* progress bar: the green part grows with the tasks done */}
          <View style={[styles.track, { backgroundColor: colors.grid0 }]}>
            <View style={{ flex: doneToday.length, backgroundColor: colors.primary }} />
            <View style={{ flex: pending.length }} />
          </View>

          <Text style={[styles.progressHint, { color: colors.subtext }]}>
            {pending.length === 0 && total > 0
              ? "All done for today. Nice work!"
              : `${pending.length} ${pending.length === 1 ? "task" : "tasks"} left`}
          </Text>
        </View>

        {/* input to add a task */}
        <View style={styles.addRow}>
          <View style={[styles.inputBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="create-outline" size={18} color={colors.subtext} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Add a task"
              placeholderTextColor={colors.placeholder}
              value={title}
              onChangeText={setTitle}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
            />
          </View>
          <Pressable
            style={[
              styles.addButton,
              { backgroundColor: colors.primary },
              (title.trim() === "" || adding) && styles.disabled,
            ]}
            onPress={handleAdd}
            disabled={title.trim() === "" || adding}
          >
            {adding ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Ionicons name="add" size={24} color={colors.primaryText} />
            )}
          </Pressable>
        </View>
      </View>

      {/* the list of tasks */}
      <FlatList
        data={visible}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TaskRow
            todo={item}
            colors={colors}
            onToggle={() => handleToggle(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          refreshError ? (
            <Text style={[styles.refreshError, { color: colors.danger }]}>{refreshError}</Text>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={colors.subtext} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No tasks yet</Text>
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              Add your first task above to start your streak.
            </Text>
          </View>
        }
      />
    </View>
  );
}

// layout styles (colors are set inline so they follow the theme)
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centre: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
  },
  top: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },
  date: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.8,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  progressCount: {
    fontSize: 14,
  },
  track: {
    flexDirection: "row",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressHint: {
    fontSize: 13,
  },
  addRow: {
    flexDirection: "row",
    gap: 8,
  },
  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
  },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.5,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
  list: {
    padding: 16,
    paddingBottom: 24,
    gap: 8,
  },
  refreshError: {
    textAlign: "center",
    marginBottom: 8,
  },
  empty: {
    alignItems: "center",
    marginTop: 40,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
});