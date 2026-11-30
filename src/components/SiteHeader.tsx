import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand-wordmark" href="/">
          haam
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/privacy">privacy</Link>
          <Link href="/terms">terms</Link>
        </nav>
      </div>
    </header>
  );
}
