import { View, Text, TextInput, StyleSheet, type TextInputProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Colors } from "@/lib/colors";

// props: a label, an icon, the colors, and the normal TextInput props
type FormFieldProps = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: Colors;
};

// a label above an input with an icon on the left
export function FormField({ label, icon, colors, ...inputProps }: FormFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: colors.input, borderColor: colors.border }]}>
        <Ionicons name={icon} size={18} color={colors.subtext} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholderTextColor={colors.placeholder}
          {...inputProps}
        />
      </View>
    </View>
  );
}

// layout styles (colors are set inline so they follow the theme)
const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  box: {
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
});