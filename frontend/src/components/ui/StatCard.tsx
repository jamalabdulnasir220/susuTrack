import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  icon,
  tone = "emerald",
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone?: "emerald" | "cyan" | "amber" | "rose";
}) {
  const toneClass = {
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
  }[tone];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`grid size-9 place-items-center rounded-md ring-1 ${toneClass}`}>{icon}</span>
      </div>
      <p className="mt-3 truncate text-2xl font-semibold tracking-normal">{value}</p>
    </div>
  );
}
