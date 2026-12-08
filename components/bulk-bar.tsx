"use client";

import { useState } from "react";
import Select from "./select";
import { stageLabel } from "./bits";
import { buttonMotion } from "./styles";
import { STATUSES, type Status } from "@/lib/types";

type BulkBarProps = {
  count: number;
  /** How many jobs are showing, for "Select all". */
  total: number;
  onSelectAll: () => void;
  onClear: () => void;
  onStage: (status: Status) => void;
  onRemove: () => void;
};

const small = `h-9 whitespace-nowrap rounded-md px-3 text-sm font-medium ${buttonMotion}`;

/** Floats at the bottom while jobs are selected, so the actions stay in reach however far down the list you are. */
export default function BulkBar({ count, total, onSelectAll, onClear, onStage, onRemove }: BulkBarProps) {
  const [confirming, setConfirming] = useState(false);
  const jobs = `${count} ${count === 1 ? "job" : "jobs"}`;

  return (
    <div
      role="toolbar"
      aria-label="Selected jobs"
      className="pop fixed inset-x-4 bottom-4 z-40 flex flex-wrap items-center gap-2 rounded-card border border-line bg-raised p-2 pl-4 shadow-[var(--shadow)] [--pop-origin:bottom] sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2"
    >
      {confirming ? (
        <>
          <span className="mr-auto text-sm font-medium">Remove {jobs}? This can't be undone.</span>
          <button
            onClick={() => {
              setConfirming(false);
              onRemove();
            }}
            className={`${small} bg-closed text-white hover:brightness-110`}
          >
            Remove
          </button>
          <button onClick={() => setConfirming(false)} className={`${small} border border-line text-soft hover:bg-sunken hover:text-text`}>
            Keep
          </button>
        </>
      ) : (
        <>
          <span className="text-sm font-medium tabular-nums">{count} selected</span>
          {count < total && (
            <button onClick={onSelectAll} className={`${small} px-2 text-brand hover:bg-brand-soft`}>
              Select all {total}
            </button>
          )}
          <span className="basis-full max-sm:order-2 sm:hidden" aria-hidden />
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden />
          <Select
            label="Move to…"
            side="up"
            className="min-w-0 flex-1 max-sm:order-3 sm:w-40 sm:flex-none"
            value=""
            onChange={(v) => onStage(v as Status)}
            options={STATUSES.filter((s) => s !== "archived").map((s) => ({ value: s, label: stageLabel(s) }))}
          />
          <button onClick={() => onStage("archived")} className={`${small} border border-line text-soft hover:bg-sunken hover:text-text max-sm:order-3`}>
            Archive
          </button>
          <button onClick={() => setConfirming(true)} className={`${small} text-soft hover:bg-closed/10 hover:text-closed max-sm:order-3`}>
            Remove
          </button>
          <button
            onClick={onClear}
            aria-label="Clear selection"
            title="Clear selection (Esc)"
            // Last in tab order; on a phone it moves up beside the count, the actions taking the second line.
            className={`ml-auto flex size-9 items-center justify-center rounded-md text-faint hover:bg-sunken hover:text-text ${buttonMotion}`}
          >
            <svg aria-hidden viewBox="0 0 12 12" className="size-3">
              <path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
