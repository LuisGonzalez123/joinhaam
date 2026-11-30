import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        <Link href="/privacy">privacy</Link>
        {" · "}
        <Link href="/terms">terms</Link>
      </p>
    </footer>
  );
}
