"use client";

import { useEffect } from "react";
import { recordRecentItem } from "@/lib/recents";

type RecordRecentItemProps = {
  id: string;
  href: string;
  title: string;
  meta?: string;
};

/** Persist any content visit for the home “recent” rail. */
export function RecordRecentItem({
  id,
  href,
  title,
  meta,
}: RecordRecentItemProps) {
  useEffect(() => {
    recordRecentItem({ id, href, title, meta });
  }, [href, id, meta, title]);

  return null;
}
