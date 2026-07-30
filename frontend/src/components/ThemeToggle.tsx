import { useTheme } from "../context/ThemeContext";
import { useCallback, useRef } from "react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClick = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    toggleTheme(rect.left + rect.width / 2, rect.bottom);
  }, [toggleTheme]);

  return (
    <button
      ref={btnRef}
      onClick={handleClick}
      className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "\u{2600} Light" : "\u{263E} Dark"}
    </button>
  );
}
