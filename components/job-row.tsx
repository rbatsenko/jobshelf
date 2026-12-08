import { Fragment } from "react";
import { StageBar, StarIcon, money, scopeLabel, sinceLabel } from "./bits";
import type { MyJob } from "@/lib/my-jobs";

/**
 * One template for the header and every row, so the columns line up down the list:
 * star, company, role, stage, where, salary, applied, next step. The checkbox strip
 * sits to the left of it.
 */
const columns =
  "grid-cols-[1rem_minmax(7rem,1fr)_minmax(9rem,1.6fr)_9rem_8.5rem_8rem_7rem_minmax(8rem,1.3fr)] items-center gap-x-3 pr-5";

type Check = { checked: boolean; onChange: (checked: boolean) => void; label: string; mixed?: boolean };

/** The strip at a row's left edge. All of it toggles the box, so the target isn't just 18px. */
function SelectStrip({ checked, onChange, label, mixed = false, className }: Check & { className: string }) {
  return (
    <label className={`group flex w-10 shrink-0 cursor-pointer justify-center self-stretch ${className}`}>
      <span className="relative flex size-[18px] transition-[scale] duration-150 ease-out motion-safe:group-active:scale-90">
        <input
          type="checkbox"
          checked={checked}
          ref={(el) => {
            if (el) el.indeterminate = mixed;
          }}
          onChange={(e) => onChange(e.target.checked)}
          aria-label={label}
          className="peer size-full cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-line-strong bg-bg transition-[background-color,border-color] duration-150 group-hover:border-faint checked:border-brand checked:bg-brand group-hover:checked:border-brand indeterminate:border-brand indeterminate:bg-brand group-hover:indeterminate:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        />
        {/* The tick draws itself in; the dash is for a header with only some rows picked. */}
        <svg
          aria-hidden
          viewBox="0 0 18 18"
          className="pointer-events-none absolute inset-0 text-brand-text [--draw:12] peer-checked:[--draw:0]"
        >
          <path
            d="M5 9.4l2.6 2.6L13 6.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="[stroke-dasharray:12] [stroke-dashoffset:var(--draw)] motion-safe:transition-[stroke-dashoffset] motion-safe:duration-200 motion-safe:ease-out"
          />
        </svg>
        <svg
          aria-hidden
          viewBox="0 0 18 18"
          className="pointer-events-none absolute inset-0 text-brand-text opacity-0 peer-indeterminate:opacity-100"
        >
          <path d="M5.5 9h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    </label>
  );
}

const none = <span className="text-faint">—</span>;

/** Column names and select-all for the wide layout. Phones get labelled lines instead, so it hides there. */
export function JobTableHeader({ select }: { select: Check }) {
  return (
    <div className="hidden border-b border-line bg-sunken xl:flex">
      <SelectStrip {...select} className="items-center" />
      <div aria-hidden className={`grid flex-1 ${columns} py-2.5 text-xs font-medium text-faint`}>
        <span />
        <span>Company</span>
        <span>Role</span>
        <span>Stage</span>
        <span>Where</span>
        <span className="text-right">Salary</span>
        <span className="pl-4">Applied</span>
        <span>Next step</span>
      </div>
    </div>
  );
}

type JobRowProps = {
  job: MyJob;
  open: boolean;
  onToggle: () => void;
  selected: boolean;
  onSelect: (selected: boolean) => void;
};

/**
 * A job as one line of the table on wide screens, or two or three short lines on
 * narrow ones. The row opens its editor; the strip beside it selects it.
 */
export function JobRow({ job, open, onToggle, selected, onSelect }: JobRowProps) {
  const salary = money(job);
  const applied = sinceLabel(job.applied_at);
  const scope = job.remote_scope && job.remote_scope !== "unknown" ? job.remote_scope : null;
  const where = scope ? scopeLabel(scope) : job.location;
  const star = job.starred && (
    <span className="inline-flex text-brand">
      <StarIcon filled className="size-3.5" />
      <span className="sr-only">Starred: </span>
    </span>
  );

  return (
    <div
      className={`flex transition-[background-color] duration-100 ${
        selected ? "bg-brand-soft" : open ? "bg-sunken" : "hover:bg-sunken"
      }`}
    >
      {/* 15px lines the box up with the title's first line on narrow screens. */}
      <SelectStrip
        checked={selected}
        onChange={onSelect}
        label={`Select ${job.title} at ${job.company}`}
        className="items-start pt-[14px] xl:items-center xl:pt-0"
      />
      <button data-row onClick={onToggle} aria-expanded={open} className="block min-w-0 flex-1 text-left text-sm">
        <span className="flex items-start justify-between gap-3 py-3 pr-4 xl:hidden">
          <span className="min-w-0">
            <span className="flex items-baseline gap-1.5">
              {star}
              <span className="line-clamp-2 text-base font-semibold leading-snug">{job.title}</span>
            </span>
            {/* Wraps rather than truncates, since the salary and date sit last and would be cut first; only between values. */}
            <span className="mt-0.5 block text-soft">
              {[job.company, where, salary, applied && `applied ${applied}`]
                .filter(Boolean)
                .map((part, i) => (
                  <Fragment key={i}>
                    {i > 0 && " · "}
                    <span className="whitespace-nowrap">{part}</span>
                  </Fragment>
                ))}
            </span>
            {job.next_action && <span className="mt-1 line-clamp-2 text-text">Next: {job.next_action}</span>}
          </span>
          <StageBar status={job.status} className="flex shrink-0 flex-col-reverse items-end gap-1.5 pt-0.5" />
        </span>

        <span className={`hidden ${columns} py-3 xl:grid`}>
          <span>{star}</span>
          <span className="truncate font-medium text-text" title={job.company}>{job.company}</span>
          <span className="truncate text-text" title={job.title}>{job.title}</span>
          <StageBar status={job.status} />
          <span className={`truncate ${scope === "us" ? "text-faint" : "text-soft"}`} title={job.location ?? undefined}>
            {where ?? none}
          </span>
          <span className="truncate text-right font-medium tabular-nums text-text" title={salary ?? undefined}>{salary ?? none}</span>
          {/* Extra room, or a right-aligned salary reads as part of the date beside it. */}
          <span className="truncate pl-4 text-soft">{applied ?? none}</span>
          <span className="truncate text-text" title={job.next_action ?? undefined}>{job.next_action ?? none}</span>
        </span>
      </button>
    </div>
  );
}
