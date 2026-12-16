import { useEffect, useSyncExternalStore } from "react";
import { applyTheme, currentTheme, saveTheme, subscribeTheme } from "@/lib/theme";

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme);

  // While on "system", follow the device when it switches between light and dark
  useEffect(() => {
    if (theme !== "system" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyTheme("system");
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, [theme]);

  return { theme, choose: saveTheme };
}
