import { BoardState } from "@/types/kanban";

export const INITIAL_BOARD: BoardState = {
  columns: [
    {
      id: "col-backlog",
      title: "Backlog",
      cardIds: ["card-1", "card-2"],
    },
    {
      id: "col-ready",
      title: "Ready",
      cardIds: ["card-3", "card-4"],
    },
    {
      id: "col-progress",
      title: "In Progress",
      cardIds: ["card-5", "card-6"],
    },
    {
      id: "col-review",
      title: "In Review",
      cardIds: ["card-7", "card-8"],
    },
    {
      id: "col-done",
      title: "Done",
      cardIds: ["card-9", "card-10"],
    },
  ],
  cards: {
    "card-1": {
      id: "card-1",
      title: "Audit API rate-limit headers",
      details: "Verify burst limits and Retry-After responses across public gateway endpoints.",
      assignee: "Maya Lin",
    },
    "card-2": {
      id: "card-2",
      title: "Standardize error telemetry schema",
      details: "Align trace IDs and severity fields between checkout and billing workers.",
      assignee: "Daniel Park",
    },
    "card-3": {
      id: "card-3",
      title: "Draft Q3 release readiness checklist",
      details: "Outline rollback triggers, canary metrics, and on-call handoff owners.",
      assignee: "Sofia Alvarez",
    },
    "card-4": {
      id: "card-4",
      title: "Optimize invoice PDF rendering",
      details: "Reduce template layout pass overhead for multi-page enterprise statements.",
      assignee: "Liam O'Connor",
    },
    "card-5": {
      id: "card-5",
      title: "Implement webhook signature rotation",
      details: "Support dual active signing secrets during a 24-hour overlap window.",
      assignee: "Priya Patel",
    },
    "card-6": {
      id: "card-6",
      title: "Refine billing usage charts",
      details: "Add daily granularity ticks and responsive tooltip alignment on narrow viewports.",
      assignee: "Maya Lin",
    },
    "card-7": {
      id: "card-7",
      title: "Migrate session tokens to EdDSA",
      details: "Complete key verification benchmarks and validate backward token parsing.",
      assignee: "Daniel Park",
    },
    "card-8": {
      id: "card-8",
      title: "Accessibility pass on modal focus",
      details: "Confirm keyboard trap restoration and aria-labelledby attributes across dialogs.",
      assignee: "Sofia Alvarez",
    },
    "card-9": {
      id: "card-9",
      title: "Ship automated smoke suite",
      details: "Run critical user journey checks against staging on every release candidate.",
      assignee: "Liam O'Connor",
    },
    "card-10": {
      id: "card-10",
      title: "Publish design token palette",
      details: "Finalize contrast ratios for day and night surface tokens across core views.",
      assignee: "Priya Patel",
    },
  },
};
