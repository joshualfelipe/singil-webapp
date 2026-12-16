// Runs before the app so the page never flashes the wrong theme (same rule as src/lib/theme.ts)
(function () {
  var saved = localStorage.getItem("singil-theme");
  var dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
})();
