"use client";

import { useLayoutEffect, useRef, useState } from "react";

type BillCardSummaryProps = {
  text: string;
};

function maxLinesForViewport() {
  if (typeof window === "undefined") return 4;
  return window.matchMedia("(max-width: 860px)").matches ? 3 : 4;
}

/**
 * Fits ~4 lines (3 on mobile) and puts “…more” on that last line with the text.
 */
export function BillCardSummary({ text }: BillCardSummaryProps) {
  const hostRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  /** `null` = full text fits (or expanded). Number = char cutoff before “…more”. */
  const [cutoff, setCutoff] = useState<number | null>(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      if (expanded) {
        setCutoff(null);
        return;
      }

      const width = host.clientWidth;
      if (width <= 0) return;

      const styles = getComputedStyle(host);
      const lineHeight = parseFloat(styles.lineHeight);
      if (!Number.isFinite(lineHeight) || lineHeight <= 0) return;

      const lines = maxLinesForViewport();
      const maxHeight = lineHeight * lines + 1;

      const probe = document.createElement("p");
      probe.style.cssText = [
        "position:absolute",
        "left:-9999px",
        "top:0",
        `width:${width}px`,
        `font:${styles.font}`,
        `line-height:${styles.lineHeight}`,
        `letter-spacing:${styles.letterSpacing}`,
        "white-space:normal",
        "word-break:break-word",
        "margin:0",
        "padding:0",
      ].join(";");
      document.body.appendChild(probe);

      probe.textContent = text;
      if (probe.scrollHeight <= maxHeight) {
        document.body.removeChild(probe);
        setCutoff(null);
        return;
      }

      let low = 0;
      let high = text.length;
      let best = 0;
      while (low <= high) {
        const mid = (low + high) >> 1;
        probe.textContent = `${text.slice(0, mid).trimEnd()}… more`;
        if (probe.scrollHeight <= maxHeight) {
          best = mid;
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }

      let end = best;
      const slice = text.slice(0, end);
      const lastSpace = slice.lastIndexOf(" ");
      if (lastSpace > end * 0.55) end = lastSpace;

      document.body.removeChild(probe);
      setCutoff(Math.max(0, end));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    const media = window.matchMedia("(max-width: 860px)");
    media.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", measure);
    };
  }, [text, expanded]);

  const truncated = cutoff != null && !expanded;
  const showToggle = expanded || cutoff != null;

  return (
    <p ref={hostRef} className="bill-card__summary">
      {truncated ? text.slice(0, cutoff).trimEnd() : text}
      {truncated ? "…" : null}
      {showToggle ? (
        <>
          {" "}
          <button
            type="button"
            className="bill-card__summary-more"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "less" : "more"}
          </button>
        </>
      ) : null}
    </p>
  );
}
