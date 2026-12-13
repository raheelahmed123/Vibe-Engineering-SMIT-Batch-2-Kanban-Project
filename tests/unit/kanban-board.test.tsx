import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { KanbanBoard } from "@/components/KanbanBoard";

afterEach(() => {
  cleanup();
});

describe("KanbanBoard component", () => {
  it("renders five columns with dummy data cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("heading", { name: "Cadence" })).toBeInTheDocument();
    expect(screen.getByTestId("column-col-backlog")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-ready")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-progress")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-review")).toBeInTheDocument();
    expect(screen.getByTestId("column-col-done")).toBeInTheDocument();
    expect(screen.getByText("Audit API rate-limit headers")).toBeInTheDocument();
  });

  it("toggles between day and night mode", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const shell = screen.getByTestId("board-shell");
    const toggle = screen.getByTestId("theme-toggle");

    expect(shell).toHaveAttribute("data-theme", "day");
    await user.click(toggle);
    expect(shell).toHaveAttribute("data-theme", "night");
    await user.click(toggle);
    expect(shell).toHaveAttribute("data-theme", "day");
  });

  it("renames a column inline", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: "Backlog" }));
    const input = screen.getByRole("textbox", { name: "Column name for Backlog" });
    await user.clear(input);
    await user.type(input, "Triage{Enter}");

    expect(screen.getByRole("button", { name: "Triage" })).toBeInTheDocument();
  });

  it("adds a card with title, details, and responsible person", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: "Add card to Ready" }));
    await user.type(screen.getByLabelText("Title"), "Verify CSP headers");
    await user.type(screen.getByLabelText("Details"), "Confirm script-src policy in staging.");
    await user.type(screen.getByLabelText("Responsible Person"), "Elena Vance");
    await user.click(screen.getByRole("button", { name: "Create Card" }));

    expect(screen.getByText("Verify CSP headers")).toBeInTheDocument();
    expect(screen.getByText("Confirm script-src policy in staging.")).toBeInTheDocument();
    expect(screen.getByText("Elena Vance")).toBeInTheDocument();
    expect(screen.getByTestId("column-count-col-ready")).toHaveTextContent("3");
  });

  it("deletes a card from the board", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    expect(screen.getByText("Audit API rate-limit headers")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Delete Audit API rate-limit headers" })
    );
    expect(screen.queryByText("Audit API rate-limit headers")).not.toBeInTheDocument();
    expect(screen.getByTestId("column-count-col-backlog")).toHaveTextContent("1");
  });
});
