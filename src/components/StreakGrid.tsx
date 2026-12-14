import { View, Text, Pressable, StyleSheet } from "react-native";
import type { Colors } from "@/lib/colors";
import type { DayCell } from "@/hooks/useStreak";

// props of the grid: the weeks, the colors and the selected day
type StreakGridProps = {
  weeks: DayCell[][];
  colors: Colors;
  selectedKey: string | null;
  onSelectDay: (cell: DayCell) => void;
};

// labels on the left side, one per row (Sunday to Saturday)
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

// pick the green of a square from its number of tasks
export function levelColor(count: number, colors: Colors): string {
  if (count === 0) return colors.grid0;
  if (count === 1) return colors.grid1;
  if (count <= 3) return colors.grid2;
  if (count <= 5) return colors.grid3;
  return colors.grid4;
}

// the GitHub-like grid of squares (no context, everything from props)
export function StreakGrid({ weeks, colors, selectedKey, onSelectDay }: StreakGridProps) {
  return (
    <View style={styles.grid}>
      {/* day names column */}
      <View style={styles.column}>
        {DAY_LABELS.map((label, index) => (
          <Text key={index} style={[styles.dayLabel, { color: colors.subtext }]}>
            {label}
          </Text>
        ))}
      </View>

      {/* one column per week */}
      {weeks.map((week) => (
        <View key={week[0].key} style={styles.column}>
          {week.map((cell) => (
            <Pressable
              key={cell.key}
              disabled={cell.isFuture}
              onPress={() => onSelectDay(cell)}
              style={[
                styles.cell,
                {
                  backgroundColor: cell.isFuture ? "transparent" : levelColor(cell.count, colors),
                },
                cell.key === selectedKey && { borderWidth: 2, borderColor: colors.text },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

// layout styles (colors are set inline so they can follow the theme later)
const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    gap: 3,
  },
  column: {
    gap: 3,
  },
  cell: {
    width: 15,
    height: 15,
    borderRadius: 3,
  },
  dayLabel: {
    height: 15,
    fontSize: 9,
    lineHeight: 15,
    width: 24,
  },
});