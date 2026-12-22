/* Light or dark: follows the system until the visitor picks the other one.
   Loaded in <head> so the page never flashes the wrong theme. */
(() => {
  "use strict";
  const KEY = "theme";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const systemTheme = () => (system.matches ? "dark" : "light");

  let chosen = null;
  try { chosen = localStorage.getItem(KEY); } catch { /* storage blocked: just follow the system */ }
  if (chosen !== "light" && chosen !== "dark") chosen = null;

  function apply() {
    const theme = chosen || systemTheme();
    root.dataset.theme = theme;
    const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    document.querySelectorAll(".theme-toggle").forEach((b) => {
      b.setAttribute("aria-label", label);
      b.title = label;
    });
    document.dispatchEvent(new Event("themechange"));
  }

  function toggle() {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    // Picking what the system already uses hands control back to the system.
    chosen = next === systemTheme() ? null : next;
    try {
      if (chosen) localStorage.setItem(KEY, chosen);
      else localStorage.removeItem(KEY);
    } catch { /* not remembered, still works on this page */ }
    apply();
  }

  apply();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelectorAll(".theme-toggle").forEach((b) => b.addEventListener("click", toggle));
  });
})();
