import { RefreshCw } from "lucide-react";
import type { Group } from "../../types";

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
    <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold">{group?.name ?? "No group selected"}</h1>
        <p className="text-sm text-slate-500">
          {group ? `${group.contributionFrequency} contributions` : "Create a group to begin"}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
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
