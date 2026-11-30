"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";

type AppFooterProps = {
  /**
   * `fixed` — pinned bottom-right on desktop chrome (default).
   * `mobile` — legacy alias for fixed (kept for existing call sites).
   * `rail` — ignored; fixed footer owns the corner now.
   */
  variant?: "fixed" | "rail" | "mobile";
};

/**
 * Legal / meta links. Always pinned to the bottom-right of the viewport
 * on desktop; centered above the mobile bottom nav on small screens.
 *
 * Publishes `--layout-footer-clearance` from the live footer size so
 * right-rail panels can cap themselves and never cover these links.
 */
export function AppFooter({ variant = "fixed" }: AppFooterProps) {
  const footerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (variant === "rail") return;

    const footer = footerRef.current;
    if (!footer) return;

    const publishClearance = () => {
      const styles = getComputedStyle(footer);
      const bottom = Number.parseFloat(styles.bottom) || 0;
      const height = footer.getBoundingClientRect().height;
      const clearance = Math.ceil(height + bottom + 12);
      document.documentElement.style.setProperty(
        "--layout-footer-clearance",
        `${clearance}px`,
      );
    };

    publishClearance();
    const observer = new ResizeObserver(publishClearance);
    observer.observe(footer);
    window.addEventListener("resize", publishClearance);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", publishClearance);
    };
  }, [variant]);

  if (variant === "rail") return null;

  return (
    <footer ref={footerRef} className="app-footer app-footer--fixed">
      <nav className="app-footer__nav" aria-label="Footer">
        <Link href="/privacy">privacy</Link>
        <Link href="/terms">terms</Link>
        <span>guidelines</span>
        <span>about</span>
        <span>haam © 2026</span>
      </nav>
    </footer>
  );
}
