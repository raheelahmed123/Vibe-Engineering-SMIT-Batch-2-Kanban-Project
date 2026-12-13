"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Column } from "@/types/kanban";

interface AddCardDialogProps {
  columns: Column[];
  defaultColumnId: string;
  suggestedAssignees: string[];
  onClose: () => void;
  onCreate: (input: {
    columnId: string;
    title: string;
    details: string;
    assignee: string;
  }) => void;
}

export function AddCardDialog({
  columns,
  defaultColumnId,
  suggestedAssignees,
  onClose,
  onCreate,
}: AddCardDialogProps) {
  const [columnId, setColumnId] = useState(defaultColumnId);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !assignee.trim()) return;
    onCreate({
      columnId,
      title: title.trim(),
      details: details.trim(),
      assignee: assignee.trim(),
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-card-heading"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2
              id="add-card-heading"
              className="text-base font-bold text-[var(--text-primary)]"
            >
              Create New Card
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Assign an owner and place the task in a workflow stage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="card-column"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              Column
            </label>
            <select
              id="card-column"
              value={columnId}
              onChange={(e) => setColumnId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-indigo)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-indigo)]/25"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="card-title"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="card-title"
              type="text"
              required
              placeholder="e.g. Finalize onboarding flow"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-indigo)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-indigo)]/25"
            />
          </div>

          <div>
            <label
              htmlFor="card-details"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              Details
            </label>
            <textarea
              id="card-details"
              rows={3}
              placeholder="Summarize acceptance criteria or implementation notes"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-indigo)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-indigo)]/25"
            />
          </div>

          <div>
            <label
              htmlFor="card-assignee"
              className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
            >
              Responsible Person
            </label>
            <input
              id="card-assignee"
              type="text"
              required
              placeholder="e.g. Maya Lin"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-indigo)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-indigo)]/25"
            />

            {suggestedAssignees.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {suggestedAssignees.map((person) => (
                  <button
                    key={person}
                    type="button"
                    onClick={() => setAssignee(person)}
                    className={[
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer",
                      assignee === person
                        ? "border-[var(--accent-indigo)] bg-[var(--accent-indigo-soft)] text-[var(--accent-indigo)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 text-[var(--text-secondary)] hover:border-[var(--accent-indigo)]/50",
                    ].join(" ")}
                  >
                    {person}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--accent-indigo)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-indigo-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-indigo)] focus-visible:ring-offset-2 transition-colors cursor-pointer"
            >
              Create Card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
