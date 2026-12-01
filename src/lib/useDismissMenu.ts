import { useEffect } from "react";

/** Tailwind's `md`, where every nav swaps its menu button for inline links. */
const DESKTOP = "(min-width: 48rem)";

/**
 * Closes a mobile menu on Escape, and when the viewport reaches desktop width.
 * Without the second, rotating a phone hides the menu and its close button
 * while leaving it open, including any scroll lock.
 */
export function useDismissMenu(
  open: boolean,
  setOpen: (open: boolean) => void
) {
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia(DESKTOP);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open, setOpen]);
}
