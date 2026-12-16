export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "singil-theme";

export function storedTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

function systemPrefersDark(): boolean {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

// "system" follows the device; the choice is remembered in this browser
export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && systemPrefersDark());
  document.documentElement.classList.toggle("dark", dark);
}

// One shared value, so the menu and the toaster always agree
let current: Theme = storedTheme();
const listeners = new Set<() => void>();

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const currentTheme = () => current;

export function saveTheme(theme: Theme) {
  if (theme === "system") localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, theme);
  current = theme;
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}
