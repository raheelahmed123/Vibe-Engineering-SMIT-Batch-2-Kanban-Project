"use client";

import { useState, useRef, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import { KanbanCard } from "@/components/KanbanCard";
import { Card, Column } from "@/types/kanban";

const COLUMN_ACCENTS = [
  "bg-[var(--accent-indigo)]",
  "bg-[var(--accent-amber)]",
  "bg-[var(--accent-indigo)]",
  "bg-[var(--accent-amber)]",
  "bg-[var(--accent-emerald)]",
] as const;

const COUNT_ACCENTS = [
  "bg-[var(--accent-indigo-soft)] text-[var(--accent-indigo)]",
  "bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]",
  "bg-[var(--accent-indigo-soft)] text-[var(--accent-indigo)]",
  "bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]",
  "bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]",
] as const;

interface KanbanColumnProps {
  column: Column;
  index: number;
  cards: Card[];
  onRename: (columnId: string, title: string) => void;
  onAddCard: (columnId: string) => void;
  onDeleteCard: (cardId: string) => void;
}

export function KanbanColumn({
  column,
  index,
  cards,
  onRename,
  onAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "Column",
      columnId: column.id,
    },
  });

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    setDraftTitle(column.title);
    setIsEditing(true);
  }

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRename(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  }

  function cancelRename() {
    setDraftTitle(column.title);
    setIsEditing(false);
  }

  const barAccent = COLUMN_ACCENTS[index % COLUMN_ACCENTS.length];
  const badgeAccent = COUNT_ACCENTS[index % COUNT_ACCENTS.length];

  return (
    <section
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-column)] overflow-hidden min-h-[480px] transition-colors duration-150"
    >
      <div className={`h-1.5 w-full ${barAccent}`} />

      <header className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelRename();
                }
              }}
              aria-label={`Column name for ${column.title}`}
              maxLength={40}
              className="w-full rounded-lg border border-[var(--accent-indigo)] bg-[var(--bg-input)] px-2 py-1 text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={startEditing}
              title="Click to rename column"
              className="group/title flex items-center gap-1.5 min-w-0 rounded-lg px-1.5 py-0.5 -ml-1.5 text-left hover:bg-[var(--bg-subtle)]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] transition-colors cursor-pointer"
            >
              <h2 className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)]">
                {column.title}
              </h2>
              <Pencil
                className="h-3 w-3 shrink-0 text-[var(--text-muted)] opacity-0 group-hover/title:opacity-100 group-focus-visible/title:opacity-100 transition-opacity"
                aria-hidden="true"
              />
            </button>
          )}

          <span
            data-testid={`column-count-${column.id}`}
            className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${badgeAccent}`}
          >
            {cards.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddCard(column.id)}
          aria-label={`Add card to ${column.title}`}
          className="shrink-0 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-indigo)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div
        ref={setNodeRef}
        data-testid={`column-dropzone-${column.id}`}
        className={[
          "flex-1 flex flex-col gap-2.5 px-3 pb-3 pt-1 rounded-b-xl transition-colors duration-150",
          isOver ? "bg-[var(--accent-indigo-soft)] ring-2 ring-inset ring-[var(--accent-indigo)]/50" : "",
        ].join(" ")}
      >
        <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              columnId={column.id}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>

        {cards.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] p-4 text-center text-xs font-medium text-[var(--text-muted)]">
            Drop a card here
          </div>
        )}
      </div>

      <footer className="px-3 pb-3 pt-1">
        <button
          type="button"
          onClick={() => onAddCard(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-indigo)] hover:bg-[var(--accent-indigo-soft)] hover:text-[var(--accent-indigo)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add card
        </button>
      </footer>
    </section>
  );
}
