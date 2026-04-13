"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useHabits } from "@/hooks/useHabits";

type HabitsContextValue = ReturnType<typeof useHabits>;

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const value = useHabits();
  return (
    <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>
  );
}

export function useHabitsContext() {
  const ctx = useContext(HabitsContext);
  if (!ctx) {
    throw new Error("useHabitsContext must be used within HabitsProvider");
  }
  return ctx;
}
