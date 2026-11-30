import { THEME_STORAGE_KEY } from "@/lib/theme";

/** Runs before paint to avoid a light/dark flash. */
export function ThemeScript() {
  const script = `
(() => {
  try {
    const key = ${JSON.stringify(THEME_STORAGE_KEY)};
    const stored = localStorage.getItem(key);
    const mode =
      stored === "light" || stored === "dark"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.dataset.theme = mode;
  } catch (_) {}
})();`;

  return (
    <script
      id="haam-theme-script"
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
