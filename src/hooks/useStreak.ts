import { useMemo } from "react";
import { useTodos } from "@/context/TodosContext";
import { toDayKey } from "@/lib/dates";

// one square of the grid
export type DayCell = {
  key: string;
  count: number;
  isFuture: boolean;
};

// number of weeks shown in the grid
const WEEKS = 16;

// turn a "YYYY-MM-DD" key back into a local date
function keyToDate(key: string): Date {
  const parts = key.split("-");
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

// custom hook: computes the grid and the streaks from the tasks
export function useStreak() {
  const { todos } = useTodos();

  // only recompute when the list of tasks changes
  return useMemo(() => {
    // count the tasks done on each day
    const counts: Record<string, number> = {};
    for (const todo of todos) {
      if (todo.done && todo.done_at) {
        const key = toDayKey(new Date(todo.done_at));
        counts[key] = (counts[key] ?? 0) + 1;
      }
    }

    // today at midnight, in local time
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKeyValue = toDayKey(today);

    // current streak: start today, or yesterday if nothing is done yet today
    let currentStreak = 0;
    const cursor = new Date(today);
    if (!counts[todayKeyValue]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (counts[toDayKey(cursor)]) {
      currentStreak = currentStreak + 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // best streak: walk the active days in order and count consecutive ones
    const activeKeys = Object.keys(counts).sort();
    let bestStreak = 0;
    let run = 0;
    let previousKey = "";
    for (const key of activeKeys) {
      if (previousKey === "") {
        run = 1;
      } else {
        const expected = keyToDate(previousKey);
        expected.setDate(expected.getDate() + 1);
        run = toDayKey(expected) === key ? run + 1 : 1;
      }
      if (run > bestStreak) {
        bestStreak = run;
      }
      previousKey = key;
    }

    // first day of the grid: the Sunday of the oldest week
    const start = new Date(today);
    start.setDate(start.getDate() - today.getDay() - (WEEKS - 1) * 7);

    // build the grid: one array per week, from Sunday to Saturday
    const weeks: DayCell[][] = [];
    for (let w = 0; w < WEEKS; w++) {
      const week: DayCell[] = [];
      for (let d = 0; d < 7; d++) {
        const day = new Date(start);
        day.setDate(start.getDate() + w * 7 + d);
        const key = toDayKey(day);
        week.push({ key: key, count: counts[key] ?? 0, isFuture: day > today });
      }
      weeks.push(week);
    }

    // total of tasks ever done
    let totalDone = 0;
    for (const key of activeKeys) {
      totalDone = totalDone + counts[key];
    }

    return {
      weeks,
      currentStreak,
      bestStreak,
      totalDone,
      activeDays: activeKeys.length,
    };
  }, [todos]);
}