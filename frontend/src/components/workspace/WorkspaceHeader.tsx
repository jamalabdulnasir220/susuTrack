import { CalendarDays, RefreshCw } from "lucide-react";
import type { Group } from "../../types";
import { currency } from "../../lib/formatters";

type WorkspaceHeaderProps = {
  group: Group | null;
  loading: boolean;
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onRefresh: () => void;
  onYearChange: (year: number) => void;
};

export function WorkspaceHeader({
  group,
  loading,
  month,
  year,
  onMonthChange,
  onRefresh,
  onYearChange,
}: WorkspaceHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-100 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="truncate text-2xl font-semibold">{group?.name ?? "No group selected"}</h1>
          {group && <span className="badge badge-green">{currency.format(group.contributionAmount)}</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
          <span>{group ? `${group.contributionFrequency} contributions` : "Create a group to begin"}</span>
          {group && <span>{group.collectionFrequency} collections</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
        <CalendarDays size={18} className="text-slate-500" />
        <input
          className="input w-24"
          type="number"
          min="1"
          max="12"
          value={month}
          onChange={(event) => onMonthChange(Number(event.target.value))}
        />
        <input
          className="input w-28"
          type="number"
          min="2000"
          value={year}
          onChange={(event) => onYearChange(Number(event.target.value))}
        />
        <button className="icon-button" type="button" onClick={onRefresh} aria-label="Refresh" title="Refresh">
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
    </div>
  );
}
