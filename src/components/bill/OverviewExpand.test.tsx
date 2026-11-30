import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { OverviewExpand } from "./OverviewExpand";

describe("OverviewExpand", () => {
  it("shows full short text without toggle", () => {
    render(<OverviewExpand text="short overview" />);
    expect(screen.getByText("short overview")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /read more/i })).not.toBeInTheDocument();
  });

  it("truncates long text and expands on click", async () => {
    const user = userEvent.setup();
    const long = "x".repeat(400);
    render(<OverviewExpand text={long} />);
    expect(screen.getByRole("button", { name: /read more/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /read more/i }));
    expect(screen.getByRole("button", { name: /show less/i })).toBeInTheDocument();
    expect(screen.getByText(long)).toBeInTheDocument();
  });
});
