export type BillPositionValue = "yea" | "nay" | "no_vote";

export type VoteColumnLabel = "yes" | "no" | "no vote";

export function positionFromColumn(
  label: VoteColumnLabel,
): BillPositionValue {
  if (label === "yes") return "yea";
  if (label === "no") return "nay";
  return "no_vote";
}

export function columnFromPosition(
  position: string | null | undefined,
): VoteColumnLabel | null {
  switch (position) {
    case "yea":
      return "yes";
    case "nay":
      return "no";
    case "no_vote":
      return "no vote";
    default:
      return null;
  }
}

async function positionFetch(
  billId: string,
  init: { method: "PUT" | "DELETE"; body?: unknown },
): Promise<void> {
  const url = new URL(
    `/api/heyhaam/bills/${encodeURIComponent(billId)}/position/`,
    window.location.origin,
  );
  const response = await fetch(url, {
    method: init.method,
    headers: {
      Accept: "application/json",
      ...(init.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    credentials: "same-origin",
    cache: "no-store",
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  if (!response.ok) {
    const err = new Error(`position ${init.method} failed: ${response.status}`);
    (err as Error & { status: number }).status = response.status;
    throw err;
  }
}

/** PUT `/bills/{id}/position/` — `{ position, note? }` (note = vote caption, not a bill comment). */
export async function setBillPosition(
  billId: string,
  position: BillPositionValue,
  options?: { note?: string },
): Promise<void> {
  const note = options?.note?.trim();
  await positionFetch(billId, {
    method: "PUT",
    body: note ? { position, note } : { position },
  });
}

/** DELETE `/bills/{id}/position/` — clear your vote. */
export async function clearBillPosition(billId: string): Promise<void> {
  await positionFetch(billId, { method: "DELETE" });
}
