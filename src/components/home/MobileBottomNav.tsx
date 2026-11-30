"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sidebarNav } from "@/lib/home-mock";
import { ClipboardIcon, HouseIcon, MenuIcon } from "./Icons";

function NavIcon({ name }: { name: (typeof sidebarNav)[number]["icon"] }) {
  switch (name) {
    case "house":
      return <HouseIcon className="mobile-bottom-nav__icon" />;
    case "menu":
      return <MenuIcon className="mobile-bottom-nav__icon" />;
    case "clipboard":
      return <ClipboardIcon className="mobile-bottom-nav__icon" />;
    default:
      return null;
  }
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const homeActive = pathname === "/" || pathname.startsWith("/bills/");
  const launcherActive =
    pathname === "/launcher" ||
    pathname.startsWith("/budget") ||
    pathname.startsWith("/register-to-vote");
  const fypActive = pathname === "/for-you" || pathname.startsWith("/for-you/");

  return (
    <nav className="mobile-bottom-nav" aria-label="Primary mobile">
      {sidebarNav.map((item) => {
        if (item.disabled || !item.href) {
          return (
            <span
              key={item.id}
              className="mobile-bottom-nav__item is-disabled"
              title="coming soon"
              aria-disabled="true"
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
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
            className={`mobile-bottom-nav__item${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
