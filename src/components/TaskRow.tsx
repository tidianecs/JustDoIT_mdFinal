import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Todo } from "@/lib/types";
import type { Colors } from "@/lib/colors";

// props of one row: the task, the colors, and what to do on press
type TaskRowProps = {
  todo: Todo;
  colors: Colors;
  onToggle: () => void;
  onDelete: () => void;
};

// write the time a task was completed, like "14:32"
function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

// one task in the list (no context here, everything comes from props)
export function TaskRow({ todo, colors, onToggle, onDelete }: TaskRowProps) {
  return (
    <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* round checkbox and title, a tap checks or unchecks the task */}
      <Pressable style={styles.main} onPress={onToggle}>
        <Ionicons
          name={todo.done ? "checkmark-circle" : "ellipse-outline"}
          size={24}
          color={todo.done ? colors.accent : colors.subtext}
        />
        <View style={styles.textBox}>
          <Text
            style={[
              styles.title,
              { color: todo.done ? colors.subtext : colors.text },
              todo.done && styles.titleDone,
            ]}
          >
            {todo.title}
          </Text>
          {/* completion time, only for done tasks */}
          {todo.done && todo.done_at && (
            <Text style={[styles.time, { color: colors.subtext }]}>
              Completed at {formatTime(todo.done_at)}
            </Text>
          )}
        </View>
      </Pressable>

      {/* delete button, discreet */}
      <Pressable onPress={onDelete} hitSlop={10}>
        <Ionicons name="trash-outline" size={19} color={colors.subtext} />
      </Pressable>
    </View>
  );
}

// layout styles (colors are set inline so they follow the theme)
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  textBox: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
  },
  titleDone: {
    textDecorationLine: "line-through",
  },
  time: {
    fontSize: 12,
  },
});