"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  persistTheme,
  resolveInitialTheme,
  type ThemeMode,
} from "@/lib/theme";
import { MoreHorizontalIcon } from "./Icons";

/** Logged-out overflow menu — auth + theme (Reddit-style). */
export function GuestMenu() {
  const { openAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTheme(resolveInitialTheme());
  }, []);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function toggleDarkMode() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    persistTheme(next);
  }

  function openAuthAndClose(mode: "login" | "signup") {
    setOpen(false);
    openAuth(mode);
  }

  return (
    <div className="profile-menu guest-menu" ref={rootRef}>
      <button
        type="button"
        className="nav-icon-btn"
        aria-label="more settings"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <MoreHorizontalIcon />
      </button>

      {open ? (
        <div className="profile-menu__panel" id={menuId} role="menu">
          <button
            type="button"
            className="profile-menu__item"
            role="menuitem"
            onClick={() => openAuthAndClose("login")}
          >
            <span>log in / sign up</span>
          </button>
          <button
            type="button"
            className="profile-menu__item"
            role="menuitemcheckbox"
            aria-checked={theme === "dark"}
            onClick={toggleDarkMode}
          >
            <span>dark mode</span>
            <span
              className={`theme-switch${theme === "dark" ? " is-on" : ""}`}
              aria-hidden
            >
              <span className="theme-switch__knob" />
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
