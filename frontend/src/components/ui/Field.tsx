import type { ReactNode } from "react";

export function Field({
  children,
  className = "",
  compact = false,
  label,
}: {
  children: ReactNode;
  className?: string;
  compact?: boolean;
  label: string;
}) {
  return (
    <label className={`${compact ? "block" : "mb-4 block"} ${className}`}>
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}
