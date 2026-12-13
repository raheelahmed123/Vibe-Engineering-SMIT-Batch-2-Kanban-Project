"use client";

import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { GripVertical, Trash2 } from "lucide-react";
import { getAssigneeAccent, getInitials, AssigneeAccent } from "@/lib/assignee";
import { Card } from "@/types/kanban";

const AVATAR_STYLES: Record<AssigneeAccent, string> = {
  indigo:
    "bg-[var(--accent-indigo-soft)] text-[var(--accent-indigo)] border-[var(--accent-indigo)]/30",
  emerald:
    "bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] border-[var(--accent-emerald)]/30",
  amber:
    "bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]/30",
};

interface CardSurfaceProps {
  card: Card;
  onDelete?: (cardId: string) => void;
  isDragging?: boolean;
  isOverlay?: boolean;
}

export function CardSurface({
  card,
  onDelete,
  isDragging = false,
  isOverlay = false,
}: CardSurfaceProps) {
  const accent = getAssigneeAccent(card.assignee);

  return (
    <article
      data-testid={isOverlay ? `card-overlay-${card.id}` : `card-${card.id}`}
      className={[
        "group relative rounded-xl border p-3.5 transition-all duration-150 select-none",
        "bg-[var(--bg-card)] border-[var(--border-subtle)]",
        isOverlay
          ? "shadow-2xl ring-2 ring-[var(--accent-indigo)] rotate-[1deg] cursor-grabbing"
          : "shadow-xs hover:bg-[var(--bg-card-hover)] hover:border-[var(--accent-indigo)]/60 hover:shadow-md cursor-grab",
        isDragging ? "opacity-35" : "opacity-100",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          <GripVertical
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
            aria-hidden="true"
          />
          <h3 className="text-sm font-semibold leading-snug text-[var(--text-primary)] break-words">
            {card.title}
          </h3>
        </div>

        {onDelete && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            aria-label={`Delete ${card.title}`}
            className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] opacity-70 hover:opacity-100 hover:bg-[var(--accent-danger-soft)] hover:text-[var(--accent-danger)] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-danger)] transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="mt-2 pl-5.5 text-xs leading-relaxed text-[var(--text-secondary)] break-words">
          {card.details}
        </p>
      )}

      <div className="mt-3 pl-5.5 flex items-center gap-2">
        <span
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold tracking-tight ${AVATAR_STYLES[accent]}`}
          aria-hidden="true"
        >
          {getInitials(card.assignee)}
        </span>
        <span className="truncate text-xs font-medium text-[var(--text-muted)]">
          {card.assignee}
        </span>
      </div>
    </article>
  );
}

interface KanbanCardProps {
  card: Card;
  columnId: string;
  onDelete: (cardId: string) => void;
}

export function KanbanCard({ card, columnId, onDelete }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: card.id,
      data: {
        type: "Card",
        card,
        columnId,
      },
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] rounded-xl"
    >
      <CardSurface card={card} onDelete={onDelete} isDragging={isDragging} />
    </div>
  );
}
