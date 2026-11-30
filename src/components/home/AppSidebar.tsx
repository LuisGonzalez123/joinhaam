"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { sidebarNav } from "@/lib/home-mock";
import { ClipboardIcon, HouseIcon, MenuIcon } from "./Icons";
import { SignupBanner } from "./SignupBanner";

const COLLAPSE_KEY = "joinhaam.sidebar-collapsed";

function NavIcon({ name }: { name: (typeof sidebarNav)[number]["icon"] }) {
  switch (name) {
    case "house":
      return <HouseIcon className="app-nav-item__icon" />;
    case "menu":
      return <MenuIcon className="app-nav-item__icon" />;
    case "clipboard":
      return <ClipboardIcon className="app-nav-item__icon" />;
    default:
      return null;
  }
}

export function AppSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      setCollapsed(false);
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage failures
      }
      return next;
    });
  }

  const homeActive = pathname === "/" || pathname.startsWith("/bills/");
  const launcherActive =
    pathname === "/launcher" ||
    pathname.startsWith("/budget") ||
    pathname.startsWith("/register-to-vote");
  const fypActive = pathname === "/for-you" || pathname.startsWith("/for-you/");

  return (
    <aside
      className={`app-sidebar${collapsed ? " is-collapsed" : ""}`}
    >
      <div className="app-sidebar__top">
        <button
          type="button"
          className="app-sidebar__toggle"
          onClick={toggleCollapsed}
          aria-pressed={collapsed}
          aria-label={collapsed ? "expand sidebar" : "collapse sidebar"}
          title={collapsed ? "expand" : "collapse"}
        >
          <span aria-hidden>{collapsed ? "»" : "«"}</span>
        </button>

        <nav className="app-sidebar__nav" aria-label="Primary">
          {sidebarNav.map((item) => {
            if (item.disabled || !item.href) {
              return (
                <span
                  key={item.id}
                  className="app-nav-item is-disabled"
                  title={item.label}
                  aria-disabled="true"
                >
                  <NavIcon name={item.icon} />
                  <span className="app-nav-item__label">{item.label}</span>
                  <span className="app-nav-item__soon">soon</span>
                </span>
              );
            }

            const active =
              item.id === "home"
                ? homeActive
                : item.id === "launcher"
                  ? launcherActive
                  : item.id === "fyp"
                    ? fypActive
                    : pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`app-nav-item${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                title={item.label}
              >
                <NavIcon name={item.icon} />
                <span className="app-nav-item__label">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="app-sidebar__bottom">
        <SignupBanner />
      </div>
    </aside>
  );
}
