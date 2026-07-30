import { createContext, useCallback, useContext, useEffect, useState } from "react";
import ThemeDrop from "../components/ThemeDrop";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (fromX: number, fromY: number) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
  const stored = localStorage.getItem("theme") as Theme | null;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [animating, setAnimating] = useState<{ x: number; y: number; next: Theme } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = useCallback((fromX: number, fromY: number) => {
    const next: Theme = theme === "dark" ? "light" : "dark";

    if (document.startViewTransition) {
      document.startViewTransition(() => setTheme(next));
    } else {
      setTheme(next);
    }

    setAnimating({ x: fromX, y: fromY, next });
  }, [theme]);

  const finishAnimation = useCallback(() => {
    setAnimating(null);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
      {animating && (
        <ThemeDrop
          centerX={animating.x}
          centerY={animating.y}
          targetTheme={animating.next}
          onFinish={finishAnimation}
        />
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
