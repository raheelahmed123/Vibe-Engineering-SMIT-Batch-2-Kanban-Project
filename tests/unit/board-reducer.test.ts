import { describe, expect, it } from "vitest";
import { INITIAL_BOARD } from "@/data/initial-board";
import { boardReducer, findColumnIdByCard } from "@/lib/board-reducer";
import { BoardState } from "@/types/kanban";

function cloneInitial(): BoardState {
  return structuredClone(INITIAL_BOARD);
}

describe("INITIAL_BOARD", () => {
  it("contains exactly five fixed columns and valid card references", () => {
    expect(INITIAL_BOARD.columns).toHaveLength(5);

    const referencedIds = INITIAL_BOARD.columns.flatMap((col) => col.cardIds);
    expect(referencedIds.length).toBeGreaterThanOrEqual(5);

    for (const id of referencedIds) {
      const card = INITIAL_BOARD.cards[id];
      expect(card).toBeDefined();
      expect(card.title.trim().length).toBeGreaterThan(0);
      expect(card.details.trim().length).toBeGreaterThan(0);
      expect(card.assignee.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("boardReducer", () => {
  it("adds a new card to the target column with trimmed fields", () => {
    const state = cloneInitial();
    const next = boardReducer(state, {
      type: "ADD_CARD",
      columnId: "col-backlog",
      title: "  Write integration plan  ",
      details: "  Cover drag and drop flows  ",
      assignee: "  Elena Vance  ",
      id: "card-new",
    });

    expect(next.columns).toHaveLength(5);
    expect(next.columns[0].cardIds.at(-1)).toBe("card-new");
    expect(next.cards["card-new"]).toEqual({
      id: "card-new",
      title: "Write integration plan",
      details: "Cover drag and drop flows",
      assignee: "Elena Vance",
    });
  });

  it("ignores ADD_CARD when title or assignee is blank", () => {
    const state = cloneInitial();
    const withoutTitle = boardReducer(state, {
      type: "ADD_CARD",
      columnId: "col-backlog",
      title: "   ",
      details: "Details",
      assignee: "Maya Lin",
    });
    const withoutAssignee = boardReducer(state, {
      type: "ADD_CARD",
      columnId: "col-backlog",
      title: "Valid title",
      details: "Details",
      assignee: "   ",
    });

    expect(withoutTitle).toBe(state);
    expect(withoutAssignee).toBe(state);
  });

  it("deletes a card from both cards map and its column", () => {
    const state = cloneInitial();
    const next = boardReducer(state, {
      type: "DELETE_CARD",
      cardId: "card-5",
    });

    expect(next.cards["card-5"]).toBeUndefined();
    expect(findColumnIdByCard(next, "card-5")).toBeUndefined();
    expect(next.columns).toHaveLength(5);
  });

  it("moves a card across columns onto an empty target column", () => {
    const state: BoardState = {
      columns: [
        { id: "col-1", title: "One", cardIds: ["c1", "c2"] },
        { id: "col-2", title: "Two", cardIds: [] },
        { id: "col-3", title: "Three", cardIds: [] },
        { id: "col-4", title: "Four", cardIds: [] },
        { id: "col-5", title: "Five", cardIds: [] },
      ],
      cards: {
        c1: { id: "c1", title: "First", details: "D1", assignee: "Maya Lin" },
        c2: { id: "c2", title: "Second", details: "D2", assignee: "Daniel Park" },
      },
    };

    const next = boardReducer(state, {
      type: "MOVE_CARD",
      activeCardId: "c1",
      targetColumnId: "col-2",
    });

    expect(next.columns[0].cardIds).toEqual(["c2"]);
    expect(next.columns[1].cardIds).toEqual(["c1"]);
  });

  it("moves a card across columns before a specific target card", () => {
    const state = cloneInitial();
    const next = boardReducer(state, {
      type: "MOVE_CARD",
      activeCardId: "card-1",
      targetColumnId: "col-ready",
      overCardId: "card-3",
    });

    expect(next.columns[0].cardIds).toEqual(["card-2"]);
    expect(next.columns[1].cardIds).toEqual(["card-1", "card-3", "card-4"]);
  });

  it("reorders cards within the same column", () => {
    const state = cloneInitial();
    const next = boardReducer(state, {
      type: "MOVE_CARD",
      activeCardId: "card-1",
      targetColumnId: "col-backlog",
      overCardId: "card-2",
    });

    expect(next.columns[0].cardIds).toEqual(["card-2", "card-1"]);
  });

  it("renames a column while preserving the five-column count and cards", () => {
    const state = cloneInitial();
    const next = boardReducer(state, {
      type: "RENAME_COLUMN",
      columnId: "col-ready",
      title: "  Queued for Sprint  ",
    });

    expect(next.columns).toHaveLength(5);
    expect(next.columns[1].title).toBe("Queued for Sprint");
    expect(next.columns[1].cardIds).toEqual(state.columns[1].cardIds);
  });

  it("ignores empty column renames", () => {
    const state = cloneInitial();
    const next = boardReducer(state, {
      type: "RENAME_COLUMN",
      columnId: "col-ready",
      title: "   ",
    });

    expect(next).toBe(state);
  });
});
