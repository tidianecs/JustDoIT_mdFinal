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

// one task in the list (no context here, everything comes from props)
export function TaskRow({ todo, colors, onToggle, onDelete }: TaskRowProps) {
  return (
    <View style={[styles.row, { backgroundColor: colors.card }]}>
      {/* checkbox and title, a tap checks or unchecks the task */}
      <Pressable style={styles.main} onPress={onToggle}>
        <Ionicons
          name={todo.done ? "checkbox" : "square-outline"}
          size={24}
          color={colors.primary}
        />
        <Text
          style={[
            styles.title,
            { color: todo.done ? colors.subtext : colors.text },
            todo.done && styles.titleDone,
          ]}
        >
          {todo.title}
        </Text>
      </Pressable>

      {/* delete button */}
      <Pressable onPress={onDelete} hitSlop={10}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </Pressable>
    </View>
  );
}

// layout styles (colors are set inline so they can follow the theme later)
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 12,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
  },
  titleDone: {
    textDecorationLine: "line-through",
  },
});