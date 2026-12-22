import { useState } from "react";

const KEY = "singil.hideGroupTotal";

// Whether the group total is masked; remembered in this browser for every group
export function useHideTotal(): [boolean, () => void] {
  const [hidden, setHidden] = useState(() => localStorage.getItem(KEY) === "1");

  function toggle() {
    localStorage.setItem(KEY, hidden ? "0" : "1");
    setHidden(!hidden);
  }

  return [hidden, toggle];
}
