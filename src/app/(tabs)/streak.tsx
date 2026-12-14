import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useTodos } from "@/context/TodosContext";
import { useStreak, type DayCell } from "@/hooks/useStreak";
import { StreakGrid, levelColor } from "@/components/StreakGrid";
import { lightColors } from "@/lib/colors";

// write a "YYYY-MM-DD" key as a readable date
function formatKey(key: string): string {
  const parts = key.split("-");
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" });
}

// the Streak tab: stats and the GitHub-like grid
export default function Streak() {
  const { loading, error, retry, refreshing, refresh } = useTodos();
  const { weeks, currentStreak, bestStreak, totalDone, activeDays } = useStreak();
  const colors = lightColors;
  const [selected, setSelected] = useState<DayCell | null>(null);

  // first load: full screen spinner
  if (loading) {
    return (
      <View style={[styles.centre, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // first load failed: message and retry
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

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      {/* the big current streak */}
      <View style={[styles.hero, { backgroundColor: colors.card }]}>
        <Text style={styles.flame}>🔥</Text>
        <Text style={[styles.heroNumber, { color: colors.primary }]}>{currentStreak}</Text>
        <Text style={[styles.heroLabel, { color: colors.subtext }]}>
          {currentStreak === 1 ? "day in a row" : "days in a row"}
        </Text>
      </View>

      {/* three small stats */}
      <View style={styles.statsRow}>
        <View style={[styles.stat, { backgroundColor: colors.card }]}>
          <Text style={[styles.statNumber, { color: colors.text }]}>{bestStreak}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Best streak</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.card }]}>
          <Text style={[styles.statNumber, { color: colors.text }]}>{totalDone}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Tasks done</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.card }]}>
          <Text style={[styles.statNumber, { color: colors.text }]}>{activeDays}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Active days</Text>
        </View>
      </View>

      {/* the grid of the last 16 weeks */}
      <View style={[styles.gridCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Last 16 weeks</Text>
        <StreakGrid
          weeks={weeks}
          colors={colors}
          selectedKey={selected ? selected.key : null}
          onSelectDay={setSelected}
        />

        {/* legend from less to more */}
        <View style={styles.legend}>
          <Text style={[styles.legendText, { color: colors.subtext }]}>Less</Text>
          {[0, 1, 2, 4, 6].map((count) => (
            <View
              key={count}
              style={[styles.legendCell, { backgroundColor: levelColor(count, colors) }]}
            />
          ))}
          <Text style={[styles.legendText, { color: colors.subtext }]}>More</Text>
        </View>
      </View>

      {/* details of the tapped day */}
      <Text style={[styles.selectedText, { color: colors.subtext }]}>
        {selected
          ? `${selected.count} ${selected.count === 1 ? "task" : "tasks"} done on ${formatKey(selected.key)}`
          : "Tap a square to see that day"}
      </Text>
    </ScrollView>
  );
}

// layout styles (colors are set inline so they can follow the theme later)
const styles = StyleSheet.create({
  centre: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 16,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  hero: {
    alignItems: "center",
    paddingVertical: 24,
    borderRadius: 14,
  },
  flame: {
    fontSize: 36,
  },
  heroNumber: {
    fontSize: 56,
    fontWeight: "bold",
  },
  heroLabel: {
    fontSize: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  gridCard: {
    padding: 14,
    borderRadius: 14,
    gap: 12,
    alignItems: "center",
  },
  sectionTitle: {
    alignSelf: "flex-start",
    fontSize: 16,
    fontWeight: "600",
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-end",
  },
  legendText: {
    fontSize: 11,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  selectedText: {
    textAlign: "center",
    fontSize: 14,
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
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
});