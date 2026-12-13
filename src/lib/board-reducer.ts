import { arrayMove } from "@dnd-kit/sortable";
import { BoardState, Card } from "@/types/kanban";

export type BoardAction =
  | {
      type: "ADD_CARD";
      columnId: string;
      title: string;
      details: string;
      assignee: string;
      id?: string;
    }
  | {
      type: "DELETE_CARD";
      cardId: string;
    }
  | {
      type: "MOVE_CARD";
      activeCardId: string;
      targetColumnId: string;
      overCardId?: string;
    }
  | {
      type: "RENAME_COLUMN";
      columnId: string;
      title: string;
    };

export function findColumnIdByCard(state: BoardState, cardId: string): string | undefined {
  return state.columns.find((col) => col.cardIds.includes(cardId))?.id;
}

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case "ADD_CARD": {
      const title = action.title.trim();
      const details = action.details.trim();
      const assignee = action.assignee.trim();
      if (!title || !assignee) return state;

      const targetColumn = state.columns.find((col) => col.id === action.columnId);
      if (!targetColumn) return state;

      const id = action.id ?? crypto.randomUUID();
      const newCard: Card = { id, title, details, assignee };

      return {
        columns: state.columns.map((col) =>
          col.id === action.columnId ? { ...col, cardIds: [...col.cardIds, id] } : col
        ),
        cards: {
          ...state.cards,
          [id]: newCard,
        },
      };
    }

    case "DELETE_CARD": {
      if (!state.cards[action.cardId]) return state;

      const remainingCards = { ...state.cards };
      delete remainingCards[action.cardId];

      return {
        columns: state.columns.map((col) =>
          col.cardIds.includes(action.cardId)
            ? { ...col, cardIds: col.cardIds.filter((id) => id !== action.cardId) }
            : col
        ),
        cards: remainingCards,
      };
    }

    case "MOVE_CARD": {
      const { activeCardId, targetColumnId, overCardId } = action;
      const sourceColumnId = findColumnIdByCard(state, activeCardId);
      if (!sourceColumnId) return state;

      const targetColumn = state.columns.find((col) => col.id === targetColumnId);
      if (!targetColumn) return state;

      if (sourceColumnId === targetColumnId) {
        if (!overCardId || activeCardId === overCardId) return state;
        const oldIndex = targetColumn.cardIds.indexOf(activeCardId);
        const newIndex = targetColumn.cardIds.indexOf(overCardId);
        if (oldIndex === -1 || newIndex === -1) return state;

        return {
          ...state,
          columns: state.columns.map((col) =>
            col.id === targetColumnId
              ? { ...col, cardIds: arrayMove(col.cardIds, oldIndex, newIndex) }
              : col
          ),
        };
      }

      const nextTargetIds = [...targetColumn.cardIds];
      const overIndex = overCardId ? nextTargetIds.indexOf(overCardId) : -1;
      const insertIndex = overIndex >= 0 ? overIndex : nextTargetIds.length;
      nextTargetIds.splice(insertIndex, 0, activeCardId);

      return {
        ...state,
        columns: state.columns.map((col) => {
          if (col.id === sourceColumnId) {
            return { ...col, cardIds: col.cardIds.filter((id) => id !== activeCardId) };
          }
          if (col.id === targetColumnId) {
            return { ...col, cardIds: nextTargetIds };
          }
          return col;
        }),
      };
    }

    case "RENAME_COLUMN": {
      const title = action.title.trim();
      if (!title) return state;

      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === action.columnId ? { ...col, title } : col
        ),
      };
    }
  }
}
