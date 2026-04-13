export const HABIT_CATEGORIES = [
  "mind",
  "movement",
  "grooming",
  "nutrition",
] as const;

export type HabitCategory = (typeof HABIT_CATEGORIES)[number];

export const HABIT_CATEGORY_ORDER: HabitCategory[] = [
  "mind",
  "movement",
  "grooming",
  "nutrition",
];

export const HABIT_CATEGORY_LABELS: Record<HabitCategory, string> = {
  mind: "Mind",
  movement: "Movement",
  grooming: "Grooming",
  nutrition: "Nutrition",
};

export const DEFAULT_HABIT_CATEGORY: HabitCategory = "mind";

/** Section container: left accent + light tint */
export const HABIT_CATEGORY_SECTION_CLASS: Record<HabitCategory, string> = {
  mind: "border-l-[3px] border-sky-400 bg-sky-50/80",
  movement: "border-l-[3px] border-amber-400 bg-amber-50/80",
  grooming: "border-l-[3px] border-violet-400 bg-violet-50/80",
  nutrition: "border-l-[3px] border-emerald-400 bg-emerald-50/80",
};

export const HABIT_CATEGORY_BADGE_CLASS: Record<HabitCategory, string> = {
  mind: "bg-sky-100 text-sky-800",
  movement: "bg-amber-100 text-amber-900",
  grooming: "bg-violet-100 text-violet-900",
  nutrition: "bg-emerald-100 text-emerald-900",
};

export function isHabitCategory(v: unknown): v is HabitCategory {
  return (
    typeof v === "string" &&
    (HABIT_CATEGORIES as readonly string[]).includes(v)
  );
}
