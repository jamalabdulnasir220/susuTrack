import type { ReactNode } from "react";

export function DataList({ children, emptyLabel }: { children: ReactNode[] | ReactNode; emptyLabel: string }) {
  const childArray = Array.isArray(children) ? children : [children];

  if (childArray.length === 0 || childArray.every((child) => child === null || child === undefined)) {
    return (
      <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 py-8 text-center text-sm text-slate-500">
        {emptyLabel}
      </div>
    );
  }

  return <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">{children}</div>;
}
