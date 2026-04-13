"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import {
  DEFAULT_HABIT_CATEGORY,
  HABIT_CATEGORIES,
  HABIT_CATEGORY_BADGE_CLASS,
  HABIT_CATEGORY_LABELS,
  type HabitCategory,
} from "@/lib/habit-categories";
import { useHabitsContext } from "@/context/HabitsContext";

export function SettingsScreen() {
  const { mounted, habits, addHabit, deleteHabit } = useHabitsContext();
  const [name, setName] = useState("");
  const [category, setCategory] =
    useState<HabitCategory>(DEFAULT_HABIT_CATEGORY);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    addHabit(name, category);
    setName("");
  };

  if (!mounted) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-6">
        <div className="h-10 w-full max-w-sm animate-pulse rounded-xl bg-neutral-200/80" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-5 pb-28 pt-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Habits
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Add or remove what you want to track each day.
        </p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="habit-name"
            className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500"
          >
            Name
          </label>
          <input
            id="habit-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New habit"
            className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-base text-neutral-900 placeholder:text-neutral-400 outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring-4"
            maxLength={80}
            aria-label="New habit name"
          />
        </div>

        <div>
          <span
            id="category-label"
            className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500"
          >
            Category
          </span>
          <div
            className="flex rounded-2xl bg-neutral-100/90 p-1 ring-1 ring-neutral-200/80"
            role="group"
            aria-labelledby="category-label"
          >
            {HABIT_CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <motion.button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`relative flex-1 rounded-xl py-2.5 text-center text-xs font-semibold transition-colors ${
                    active
                      ? "text-neutral-900"
                      : "text-neutral-500 hover:text-neutral-700"
                  }`}
                  aria-pressed={active}
                  aria-label={`Category ${HABIT_CATEGORY_LABELS[c]}`}
                >
                  {active && (
                    <motion.span
                      layoutId="category-pill"
                      className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-neutral-200/80"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 35,
                      }}
                    />
                  )}
                  <span className="relative z-10">
                    {HABIT_CATEGORY_LABELS[c]}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={!name.trim()}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-sm font-semibold text-white shadow-sm disabled:opacity-40"
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="h-5 w-5" strokeWidth={2} />
          Add habit
        </motion.button>
      </form>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-900">
          Your list
        </h2>
        {habits.length === 0 ? (
          <p className="rounded-2xl bg-white px-4 py-8 text-center text-sm text-neutral-500 ring-1 ring-neutral-200/80">
            No habits yet. Add one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {habits.map((h) => (
              <motion.li
                key={h.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-sm ring-1 ring-neutral-200/80"
              >
                <span className="min-w-0 flex-1 truncate text-base font-medium text-neutral-900">
                  {h.name}
                </span>
                <span
                  className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${HABIT_CATEGORY_BADGE_CLASS[h.category]}`}
                >
                  {HABIT_CATEGORY_LABELS[h.category]}
                </span>
                <motion.button
                  type="button"
                  onClick={() => deleteHabit(h.id)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  whileTap={{ scale: 0.92 }}
                  aria-label={`Delete ${h.name}`}
                >
                  <Trash2 className="h-5 w-5" />
                </motion.button>
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
