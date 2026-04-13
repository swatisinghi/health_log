"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, Settings } from "lucide-react";
import { HabitsProvider } from "@/context/HabitsContext";
import { Dashboard } from "./Dashboard";
import { SettingsScreen } from "./SettingsScreen";

type Tab = "home" | "settings";

export function HabitApp() {
  const [tab, setTab] = useState<Tab>("home");

  return (
    <HabitsProvider>
      <div className="relative min-h-full bg-neutral-50">
        <AnimatePresence mode="wait" initial={false}>
          {tab === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <Dashboard />
            </motion.div>
          ) : (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <SettingsScreen />
            </motion.div>
          )}
        </AnimatePresence>

        <nav
          className="fixed bottom-0 left-0 right-0 z-20 border-t border-neutral-200/90 bg-white/90 backdrop-blur-md"
          aria-label="Main"
        >
          <div className="mx-auto flex max-w-[450px] items-stretch justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
            <TabButton
              active={tab === "home"}
              onClick={() => setTab("home")}
              icon={<LayoutGrid className="h-6 w-6" strokeWidth={1.75} />}
              label="Today"
            />
            <TabButton
              active={tab === "settings"}
              onClick={() => setTab("settings")}
              icon={<Settings className="h-6 w-6" strokeWidth={1.75} />}
              label="Settings"
            />
          </div>
        </nav>
      </div>
    </HabitsProvider>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 ${
        active ? "text-emerald-600" : "text-neutral-400"
      }`}
      whileTap={{ scale: 0.96 }}
    >
      {icon}
      <span className="text-[11px] font-medium">{label}</span>
    </motion.button>
  );
}
