import type { HabitCategory } from "@/lib/habit-categories";

export type Habit = {
  id: string;
  name: string;
  /** YYYY-MM-DD when the habit was added; excluded from scores on earlier days. */
  createdAt: string;
  category: HabitCategory;
};

/** date -> habitId -> completed */
export type CompletionLog = Record<string, Record<string, boolean>>;

export type HabitsState = {
  habits: Habit[];
  log: CompletionLog;
};

export const STORAGE_KEY = "health-log-habits-v1";
