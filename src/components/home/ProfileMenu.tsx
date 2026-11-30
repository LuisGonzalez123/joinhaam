"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  persistTheme,
  resolveInitialTheme,
  type ThemeMode,
} from "@/lib/theme";
import { UserIcon } from "./Icons";

/** Shown only when the user is signed in (avatar + menu). */
export function ProfileMenu() {
  const { user, signOut } = useAuth();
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

  async function handleSignOut() {
    await signOut();
    setOpen(false);
  }

  if (!user) return null;

  return (
    <div className="profile-menu" ref={rootRef}>
      <button
        type="button"
        className="profile-avatar"
        aria-label="profile"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <UserIcon className="profile-avatar__icon" />
      </button>

      {open ? (
        <div className="profile-menu__panel" id={menuId} role="menu">
          <p className="profile-menu__email" role="presentation">
            {user.email}
          </p>

          <Link
            href="/profile"
            className="profile-menu__item"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <span>view profile</span>
          </Link>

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

          <button
            type="button"
            className="profile-menu__item"
            role="menuitem"
            onClick={() => void handleSignOut()}
          >
            <span>log out</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
