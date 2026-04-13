"use client";

import { useMemo, type ComponentType } from "react";
import { motion } from "framer-motion";
import { Activity, Apple, Brain, Brush, Check } from "lucide-react";
import {
  HABIT_CATEGORY_LABELS,
  HABIT_CATEGORY_ORDER,
  HABIT_CATEGORY_SECTION_CLASS,
  type HabitCategory,
} from "@/lib/habit-categories";
import type { Habit } from "@/lib/habits-types";
import { useHabitsContext } from "@/context/HabitsContext";
import { formatDisplayDate } from "@/lib/date-utils";
import { ScoreGauge } from "./ScoreGauge";

const CATEGORY_ICONS: Record<
  HabitCategory,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  mind: Brain,
  movement: Activity,
  grooming: Brush,
  nutrition: Apple,
};

export function Dashboard() {
  const {
    mounted,
    activeToday,
    dailyScore,
    monthlyAverageScore,
    weekOverWeekPercent,
    toggleHabit,
    isCompleted,
  } = useHabitsContext();

  const displayDate = formatDisplayDate(new Date());

  const grouped = useMemo(() => {
    const map: Record<HabitCategory, Habit[]> = {
      mind: [],
      movement: [],
      grooming: [],
      nutrition: [],
    };
    for (const h of activeToday) {
      map[h.category].push(h);
    }
    return map;
  }, [activeToday]);

  if (!mounted) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6">
        <div className="h-48 w-48 animate-pulse rounded-full bg-neutral-200/80" />
        <div className="h-4 w-40 rounded bg-neutral-200" />
      </div>
    );
  }

  const wow =
    weekOverWeekPercent === null
      ? "—"
      : `${weekOverWeekPercent > 0 ? "+" : ""}${weekOverWeekPercent}%`;

  return (
    <div className="flex flex-col gap-8 px-5 pb-28 pt-6">
      <header className="space-y-1">
        <p className="text-sm font-medium text-neutral-500">{displayDate}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Today
        </h1>
      </header>

      <div className="flex flex-col items-center gap-2">
        <ScoreGauge score={activeToday.length === 0 ? 0 : dailyScore} />
        {activeToday.length === 0 && (
          <p className="text-center text-sm text-neutral-500">
            Add habits in Settings to start tracking.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/80">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Month avg
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-900">
            {monthlyAverageScore === null ? "—" : `${monthlyAverageScore}%`}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200/80">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Week-over-week
          </p>
          <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${
              weekOverWeekPercent !== null && weekOverWeekPercent > 0
                ? "text-emerald-600"
                : weekOverWeekPercent !== null && weekOverWeekPercent < 0
                  ? "text-red-500"
                  : "text-neutral-900"
            }`}
          >
            {wow}
          </p>
        </div>
      </div>

      <section className="space-y-5">
        <h2 className="text-sm font-semibold text-neutral-900">Habits</h2>
        {HABIT_CATEGORY_ORDER.map((cat) => {
          const list = grouped[cat];
          if (list.length === 0) return null;
          const Icon = CATEGORY_ICONS[cat];
          const sectionClass = HABIT_CATEGORY_SECTION_CLASS[cat];
          return (
            <div
              key={cat}
              className={`rounded-2xl py-3 pl-3 pr-2 shadow-sm ring-1 ring-neutral-200/60 ${sectionClass}`}
            >
              <div className="mb-2 flex items-center gap-2 px-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 text-neutral-700 shadow-sm ring-1 ring-neutral-200/60">
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <h3 className="text-sm font-semibold text-neutral-800">
                  {HABIT_CATEGORY_LABELS[cat]}
                </h3>
              </div>
              <ul className="space-y-2">
                {list.map((h) => {
                  const done = isCompleted(h.id);
                  return (
                    <li key={h.id}>
                      <motion.button
                        type="button"
                        onClick={() => toggleHabit(h.id)}
                        className="flex w-full items-center gap-3 rounded-xl bg-white/90 px-3 py-3 text-left shadow-sm ring-1 ring-neutral-200/70 transition-shadow hover:shadow-md"
                        whileTap={{ scale: 0.98 }}
                      >
                        <motion.span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 ${
                            done
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-neutral-200 bg-neutral-50 text-transparent"
                          }`}
                          animate={{
                            scale: done ? [1, 1.12, 1] : 1,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 18,
                          }}
                        >
                          <Check className="h-5 w-5" strokeWidth={2.5} />
                        </motion.span>
                        <span
                          className={`flex-1 text-base font-medium ${
                            done
                              ? "text-neutral-400 line-through"
                              : "text-neutral-900"
                          }`}
                        >
                          {h.name}
                        </span>
                      </motion.button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
