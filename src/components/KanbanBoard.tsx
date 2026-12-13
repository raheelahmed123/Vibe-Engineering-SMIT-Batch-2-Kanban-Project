"use client";

import { useEffect, useMemo, useReducer, useState } from "react";
import {
  CollisionDetection,
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Layers, Moon, Plus, Sun } from "lucide-react";
import { AddCardDialog } from "@/components/AddCardDialog";
import { CardSurface } from "@/components/KanbanCard";
import { KanbanColumn } from "@/components/KanbanColumn";
import { INITIAL_BOARD } from "@/data/initial-board";
import { boardReducer, findColumnIdByCard } from "@/lib/board-reducer";
import { ThemeMode } from "@/types/kanban";

const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }
  return closestCorners(args);
};

export function KanbanBoard() {
  const [board, dispatch] = useReducer(boardReducer, INITIAL_BOARD);
  const [theme, setTheme] = useState<ThemeMode>("day");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dialogColumnId, setDialogColumnId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const suggestedAssignees = useMemo(() => {
    const names = new Set(Object.values(board.cards).map((card) => card.assignee));
    return Array.from(names);
  }, [board.cards]);

  const activeCard = activeCardId ? board.cards[activeCardId] : null;

  function resolveTargetColumnId(overId: string): string | undefined {
    const isColumn = board.columns.some((col) => col.id === overId);
    if (isColumn) return overId;
    return findColumnIdByCard(board, overId);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const sourceColumnId = findColumnIdByCard(board, activeId);
    const targetColumnId = resolveTargetColumnId(overId);
    if (!sourceColumnId || !targetColumnId || sourceColumnId === targetColumnId) {
      return;
    }

    const isOverCard = Boolean(board.cards[overId]);
    dispatch({
      type: "MOVE_CARD",
      activeCardId: activeId,
      targetColumnId,
      overCardId: isOverCard ? overId : undefined,
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const targetColumnId = resolveTargetColumnId(overId);
    if (!targetColumnId) return;

    const isOverCard = Boolean(board.cards[overId]);
    dispatch({
      type: "MOVE_CARD",
      activeCardId: activeId,
      targetColumnId,
      overCardId: isOverCard ? overId : undefined,
    });
  }

  function toggleTheme() {
    setTheme((prev) => (prev === "day" ? "night" : "day"));
  }

  return (
    <div
      data-testid="board-shell"
      data-theme={theme}
      className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 12% 8%, var(--bg-ambient-a), transparent 38%), radial-gradient(circle at 88% 12%, var(--bg-ambient-b), transparent 36%)",
      }}
    >
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-indigo)] to-[var(--accent-emerald)] text-white shadow-sm">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] leading-none">
                Cadence
              </h1>
              <p className="mt-1 text-xs font-medium text-[var(--text-muted)] leading-none">
                Five-Stage Delivery Board
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDialogColumnId(board.columns[0].id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-indigo)] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[var(--accent-indigo-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] focus-visible:ring-offset-2 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Card
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "day" ? "night" : "day"} mode`}
              data-testid="theme-toggle"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-indigo)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] transition-colors cursor-pointer"
            >
              {theme === "day" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[var(--accent-amber)]" aria-hidden="true" />
                  <span>Day</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[var(--accent-indigo)]" aria-hidden="true" />
                  <span>Night</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-5 py-6 sm:px-7">
        <DndContext
          id="cadence-board-dnd"
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCardId(null)}
        >
          <div className="grid grid-flow-col auto-cols-[276px] xl:auto-cols-auto xl:grid-cols-5 gap-4 overflow-x-auto xl:overflow-visible pb-4">
            {board.columns.map((column, index) => (
              <KanbanColumn
                key={column.id}
                column={column}
                index={index}
                cards={column.cardIds
                  .map((id) => board.cards[id])
                  .filter((card): card is NonNullable<typeof card> => Boolean(card))}
                onRename={(columnId, title) =>
                  dispatch({ type: "RENAME_COLUMN", columnId, title })
                }
                onAddCard={(columnId) => setDialogColumnId(columnId)}
                onDeleteCard={(cardId) =>
                  dispatch({ type: "DELETE_CARD", cardId })
                }
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {dialogColumnId !== null && (
        <AddCardDialog
          key={dialogColumnId}
          columns={board.columns}
          defaultColumnId={dialogColumnId}
          suggestedAssignees={suggestedAssignees}
          onClose={() => setDialogColumnId(null)}
          onCreate={(input) =>
            dispatch({
              type: "ADD_CARD",
              ...input,
            })
          }
        />
      )}
    </div>
  );
}
