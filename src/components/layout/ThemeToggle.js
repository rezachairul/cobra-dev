"use client";

import { useTheme } from "next-themes";
import { FiMoon, FiSun } from "react-icons/fi";
import { iconButton } from "@/components/ui/styles";

export default function ThemeToggle({ label }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      aria-label={label}
      className={`${iconButton} text-accent`}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* Ikon dipilih lewat CSS supaya tidak ada hydration mismatch */}
      <FiSun className="hidden size-5 dark:block" aria-hidden="true" />
      <FiMoon className="block size-5 dark:hidden" aria-hidden="true" />
    </button>
  );
}
