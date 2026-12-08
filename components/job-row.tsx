import { Fragment } from "react";
import { StageBar, StarIcon, money, scopeLabel, sinceLabel } from "./bits";
import type { MyJob } from "@/lib/my-jobs";

/**
 * One template for the header and every row, so the columns line up down the list:
 * star, company, role, stage, where, salary, applied, next step.
 */
const columns =
  "grid-cols-[1rem_minmax(7rem,1fr)_minmax(9rem,1.6fr)_9rem_8.5rem_8rem_7rem_minmax(8rem,1.3fr)] items-center gap-x-3 px-5";

const none = <span className="text-faint">—</span>;

/** Column names for the wide layout. Phones get labelled lines instead, so it hides there. */
export function JobTableHeader() {
  return (
    <div aria-hidden className={`hidden ${columns} border-b border-line bg-sunken py-2.5 text-xs font-medium text-faint xl:grid`}>
      <span />
      <span>Company</span>
      <span>Role</span>
      <span>Stage</span>
      <span>Where</span>
      <span className="text-right">Salary</span>
      <span className="pl-4">Applied</span>
      <span>Next step</span>
    </div>
  );
}

/** A job as one line of the table on wide screens, or two or three short lines on narrow ones. Toggles its editor. */
export function JobRow({ job, open, onToggle }: { job: MyJob; open: boolean; onToggle: () => void }) {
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
    <button
      data-row
      onClick={onToggle}
      aria-expanded={open}
      className={`block w-full text-left text-sm transition-[background-color] duration-100 hover:bg-sunken ${open ? "bg-sunken" : ""}`}
    >
      <span className="flex items-start justify-between gap-3 px-4 py-3 xl:hidden">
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
  );
}
