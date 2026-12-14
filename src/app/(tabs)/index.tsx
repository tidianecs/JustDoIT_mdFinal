import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { useTodos } from "@/context/TodosContext";
import { TaskRow } from "@/components/TaskRow";
import { lightColors } from "@/lib/colors";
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
  const colors = lightColors;
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);

  // keep tasks not done yet, and tasks done today
  const today = todayKey();
  const pending = todos.filter((t) => !t.done);
  const doneToday = todos.filter(
    (t) => t.done && t.done_at !== null && toDayKey(new Date(t.done_at)) === today
  );
  const visible = [...pending, ...doneToday];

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
      Alert.alert("Error", message);
    } else {
      setTitle("");
    }
  }

  // check or uncheck a task
  async function handleToggle(todo: Todo) {
    const message = await toggleTodo(todo);
    if (message) {
      Alert.alert("Error", message);
    }
  }

  // ask before deleting, a deletion cannot be undone
  function handleDelete(todo: Todo) {
    Alert.alert("Delete task", `Delete "${todo.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const message = await deleteTodo(todo.id);
          if (message) {
            Alert.alert("Error", message);
          }
        },
      },
    ]);
  }

  // 1. first load: full screen spinner
  if (loading) {
    return (
      <View style={[styles.centre, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // 2. first load failed: message and retry
  if (error) {
    return (
      <View style={[styles.centre, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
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
      <View style={styles.header}>
        <Text style={[styles.date, { color: colors.text }]}>{dateLabel}</Text>
        <Text style={[styles.progress, { color: colors.subtext }]}>
          {doneToday.length} done today · {pending.length} left
        </Text>
      </View>

      {/* input to add a task */}
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          placeholder="What do you want to do?"
          placeholderTextColor={colors.placeholder}
          value={title}
          onChangeText={setTitle}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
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
            <Text style={[styles.buttonText, { color: colors.primaryText }]}>Add</Text>
          )}
        </Pressable>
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
        refreshing={refreshing}
        onRefresh={refresh}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          refreshError ? (
            <Text style={[styles.refreshError, { color: colors.danger }]}>{refreshError}</Text>
          ) : undefined
        }
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.subtext }]}>
            No tasks yet. Add your first one above!
          </Text>
        }
      />
    </View>
  );
}

// layout styles (colors are set inline so they can follow the theme later)
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centre: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 4,
  },
  date: {
    fontSize: 22,
    fontWeight: "bold",
  },
  progress: {
    fontSize: 14,
  },
  addRow: {
    flexDirection: "row",
    padding: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  addButton: {
    height: 46,
    paddingHorizontal: 18,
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
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 8,
  },
  refreshError: {
    textAlign: "center",
    marginBottom: 8,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 15,
  },
});