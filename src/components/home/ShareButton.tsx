"use client";

import { useState } from "react";
import { ShareIcon } from "./Icons";

type ShareButtonProps = {
  url?: string;
  title?: string;
  className?: string;
};

export function ShareButton({ url, title, className }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const absolute =
      url && url.startsWith("http")
        ? url
        : `${window.location.origin}${url ?? window.location.pathname}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: title ?? "haam",
          url: absolute,
        });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard failures
    }
  }

  return (
    <button
      type="button"
      className={className ?? "bill-card__share"}
      aria-label={copied ? "link copied" : "share"}
      onClick={handleShare}
    >
      <ShareIcon />
      {copied ? <span className="share-button__toast">copied</span> : null}
    </button>
  );
}
