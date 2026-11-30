import { GlobalSearch } from "@/components/search/GlobalSearch";
import Link from "next/link";
import { AuthNavActions } from "./AuthNavActions";

export function AppTopNav() {
  return (
    <header className="app-topnav">
      <div className="app-topnav__brand">
        <Link className="brand-wordmark brand-wordmark--nav" href="/">
          haam
        </Link>
      </div>
      <GlobalSearch />
      <AuthNavActions />
    </header>
  );
}
