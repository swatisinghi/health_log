"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addDays,
  eachDayInRange,
  formatLocalDate,
  startOfMonth,
} from "@/lib/date-utils";
import {
  DEFAULT_HABIT_CATEGORY,
  isHabitCategory,
} from "@/lib/habit-categories";
import type { CompletionLog, Habit, HabitsState } from "@/lib/habits-types";
import { STORAGE_KEY } from "@/lib/habits-types";

function normalizeHabit(raw: unknown): Habit | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (
    typeof o.id !== "string" ||
    typeof o.name !== "string" ||
    typeof o.createdAt !== "string"
  ) {
    return null;
  }
  return {
    id: o.id,
    name: o.name,
    createdAt: o.createdAt,
    category: isHabitCategory(o.category)
      ? o.category
      : DEFAULT_HABIT_CATEGORY,
  };
}

function loadState(): HabitsState {
  if (typeof window === "undefined") {
    return { habits: [], log: {} };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { habits: [], log: {} };
    const parsed = JSON.parse(raw) as HabitsState;
    const rawHabits = Array.isArray(parsed.habits) ? parsed.habits : [];
    const habits = rawHabits
      .map(normalizeHabit)
      .filter((h): h is Habit => h !== null);
    return {
      habits,
      log: parsed.log && typeof parsed.log === "object" ? parsed.log : {},
    };
  } catch {
    return { habits: [], log: {} };
  }
}

function habitsActiveOnDay(habits: Habit[], dayYmd: string): Habit[] {
  return habits.filter((h) => h.createdAt <= dayYmd);
}

function dailyScoreForDay(
  habits: Habit[],
  log: CompletionLog,
  dayYmd: string,
): number {
  const active = habitsActiveOnDay(habits, dayYmd);
  const total = active.length;
  if (total === 0) return 0;
  const done = active.filter((h) => log[dayYmd]?.[h.id] === true).length;
  return Math.round((done / total) * 100);
}

export function useHabits() {
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<HabitsState>({
    habits: [],
    log: {},
  });

  useEffect(() => {
    // Empty SSR state first, then load persisted data after mount (avoids hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional localStorage hydration
    setState(loadState());
    setMounted(true);
  }, []);

  const persist = useCallback((next: HabitsState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const update = useCallback(
    (updater: (prev: HabitsState) => HabitsState) => {
      setState((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const { habits, log } = state;

  const todayYmd = formatLocalDate(new Date());

  const addHabit = useCallback(
    (name: string, category: Habit["category"]) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `habit-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const createdAt = formatLocalDate(new Date());
      update((prev) => ({
        habits: [...prev.habits, { id, name: trimmed, createdAt, category }],
        log: prev.log,
      }));
    },
    [update],
  );

  const deleteHabit = useCallback(
    (id: string) => {
      update((prev) => {
        const nextLog: CompletionLog = { ...prev.log };
        for (const day of Object.keys(nextLog)) {
          const dayLog = { ...nextLog[day] };
          delete dayLog[id];
          if (Object.keys(dayLog).length === 0) delete nextLog[day];
          else nextLog[day] = dayLog;
        }
        return {
          habits: prev.habits.filter((h) => h.id !== id),
          log: nextLog,
        };
      });
    },
    [update],
  );

  const toggleHabit = useCallback(
    (habitId: string, dayYmd?: string) => {
      const day = dayYmd ?? formatLocalDate(new Date());
      update((prev) => {
        const dayLog = { ...(prev.log[day] ?? {}) };
        const nextVal = !dayLog[habitId];
        if (nextVal) dayLog[habitId] = true;
        else delete dayLog[habitId];
        const nextLog = { ...prev.log };
        if (Object.keys(dayLog).length === 0) delete nextLog[day];
        else nextLog[day] = dayLog;
        return { habits: prev.habits, log: nextLog };
      });
    },
    [update],
  );

  const dailyScore = useMemo(
    () => dailyScoreForDay(habits, log, todayYmd),
    [habits, log, todayYmd],
  );

  const monthlyAverageScore = useMemo(() => {
    const start = startOfMonth(todayYmd);
    const days = eachDayInRange(start, todayYmd);
    const scores = days
      .map((d) => dailyScoreForDay(habits, log, d))
      .filter((_, i) => habitsActiveOnDay(habits, days[i]).length > 0);
    if (scores.length === 0) return null;
    return Math.round(
      scores.reduce((a, b) => a + b, 0) / scores.length,
    );
  }, [habits, log, todayYmd]);

  const weekOverWeekPercent = useMemo(() => {
    const endThis = todayYmd;
    const startThis = addDays(endThis, -6);
    const endPrev = addDays(startThis, -1);
    const startPrev = addDays(endPrev, -6);
    const daysThis = eachDayInRange(startThis, endThis);
    const daysPrev = eachDayInRange(startPrev, endPrev);

    const avg = (days: string[]) => {
      const vals = days
        .map((d) => dailyScoreForDay(habits, log, d))
        .filter((_, i) => habitsActiveOnDay(habits, days[i]).length > 0);
      if (vals.length === 0) return null;
      return vals.reduce((a, b) => a + b, 0) / vals.length;
    };

    const thisAvg = avg(daysThis);
    const prevAvg = avg(daysPrev);
    if (thisAvg === null || prevAvg === null) return null;
    if (prevAvg === 0) return thisAvg > 0 ? 100 : 0;
    return Math.round(((thisAvg - prevAvg) / prevAvg) * 100);
  }, [habits, log, todayYmd]);

  const activeToday = useMemo(
    () => habitsActiveOnDay(habits, todayYmd),
    [habits, todayYmd],
  );

  const isCompleted = useCallback(
    (habitId: string, dayYmd?: string) => {
      const day = dayYmd ?? formatLocalDate(new Date());
      return log[day]?.[habitId] === true;
    },
    [log],
  );

  return {
    mounted,
    habits,
    activeToday,
    todayYmd,
    dailyScore,
    monthlyAverageScore,
    weekOverWeekPercent,
    addHabit,
    deleteHabit,
    toggleHabit,
    isCompleted,
  };
}
