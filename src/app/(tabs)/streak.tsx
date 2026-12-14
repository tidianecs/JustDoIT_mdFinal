import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Share,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useTodos } from "@/context/TodosContext";
import { useStreak, type DayCell } from "@/hooks/useStreak";
import { StreakGrid, levelColor } from "@/components/StreakGrid";
import { useTheme } from "@/context/ThemeContext";
import { todayKey } from "@/lib/dates";

// first letter of each day, Sunday to Saturday
const WEEK_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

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
  const { colors } = useTheme();
  const [selected, setSelected] = useState<DayCell | null>(null);

  // this week is the last column of the grid
  const thisWeek = weeks[weeks.length - 1];
  const today = todayKey();

  // number of tasks done in the 16 weeks of the grid
  let gridTotal = 0;
  for (const week of weeks) {
    for (const cell of week) {
      gridTotal = gridTotal + cell.count;
    }
  }

  // share my streak with a link that opens this tab (justdoit://streak)
  async function shareStreak() {
    const link = Linking.createURL("/streak");
    try {
      await Share.share({
        message: `I'm on a ${currentStreak} day streak on JustDoIt! ${link}`,
      });
    } catch {
      // the share sheet could not open: nothing important is lost
    }
  }

  // first load: full screen spinner
  if (loading) {
    return (
      <View style={[styles.centre, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  // first load failed: message and retry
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

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} />
      }
    >
      {/* current streak and this week */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Current streak</Text>
          <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="flame" size={14} color={colors.accent} />
            <Text style={[styles.badgeText, { color: colors.accent }]}>
              {currentStreak} {currentStreak === 1 ? "day" : "days"}
            </Text>
          </View>
        </View>

        {/* one circle per day of this week, green when a task was done */}
        <View style={styles.weekRow}>
          {thisWeek.map((cell, index) => {
            const active = cell.count > 0;
            const isToday = cell.key === today;
            return (
              <View key={cell.key} style={styles.dayBox}>
                <View
                  style={[
                    styles.dayCircle,
                    { backgroundColor: active ? colors.primary : colors.grid0 },
                    isToday && !active && { borderWidth: 1.5, borderColor: colors.accent },
                  ]}
                >
                  {active ? (
                    <Ionicons name="checkmark" size={16} color={colors.primaryText} />
                  ) : (
                    <Text style={[styles.dayLetter, { color: colors.subtext }]}>
                      {WEEK_LETTERS[index]}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* three small stats */}
      <View style={styles.statsRow}>
        <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="trophy-outline" size={18} color={colors.subtext} />
          <Text style={[styles.statNumber, { color: colors.text }]}>{bestStreak}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Best streak</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="checkmark-done-outline" size={18} color={colors.subtext} />
          <Text style={[styles.statNumber, { color: colors.text }]}>{totalDone}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Tasks done</Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="calendar-outline" size={18} color={colors.subtext} />
          <Text style={[styles.statNumber, { color: colors.text }]}>{activeDays}</Text>
          <Text style={[styles.statLabel, { color: colors.subtext }]}>Active days</Text>
        </View>
      </View>

      {/* the grid of the last 16 weeks */}
      <View
        style={[
          styles.card,
          styles.gridCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {gridTotal} {gridTotal === 1 ? "task" : "tasks"} completed in the last 16 weeks
        </Text>

        <View style={styles.gridBox}>
          <StreakGrid
            weeks={weeks}
            colors={colors}
            selectedKey={selected ? selected.key : null}
            onSelectDay={setSelected}
          />
        </View>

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

        {/* details of the tapped day */}
        <View style={[styles.selectedBox, { borderTopColor: colors.border }]}>
          <Ionicons
            name={selected ? "information-circle-outline" : "hand-left-outline"}
            size={16}
            color={colors.subtext}
          />
          <Text style={[styles.selectedText, { color: colors.subtext }]}>
            {selected
              ? `${selected.count} ${selected.count === 1 ? "task" : "tasks"} on ${formatKey(selected.key)}`
              : "Tap a square to see that day"}
          </Text>
        </View>
      </View>

      {/* share button with a deep link */}
      <Pressable
        style={[styles.shareButton, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={shareStreak}
      >
        <Ionicons name="share-outline" size={18} color={colors.text} />
        <Text style={[styles.shareText, { color: colors.text }]}>Share my streak</Text>
      </Pressable>
    </ScrollView>
  );
}

// layout styles (colors are set inline so they follow the theme)
const styles = StyleSheet.create({
  centre: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 14,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayBox: {
    alignItems: "center",
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  dayLetter: {
    fontSize: 13,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: 12,
  },
  gridCard: {
    paddingHorizontal: 10,
  },
  gridBox: {
    alignItems: "center",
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
  selectedBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  selectedText: {
    flex: 1,
    fontSize: 13,
  },
  shareButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
  },
  shareText: {
    fontSize: 15,
    fontWeight: "600",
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