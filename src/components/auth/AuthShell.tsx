import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="auth-page home-shell">
      <header className="auth-page__top">
        <Link href="/" className="brand-wordmark brand-wordmark--nav">
          haam
        </Link>
      </header>
      <main className="auth-page__main">
        <div className="auth-card">
          <h1 className="auth-card__title">{title}</h1>
          {subtitle ? <p className="auth-card__subtitle">{subtitle}</p> : null}
          {children}
        </div>
      </main>
    </div>
  );
}
