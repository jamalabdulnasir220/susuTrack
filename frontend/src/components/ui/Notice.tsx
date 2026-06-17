import type { ReactNode } from "react";

export function Notice({ tone, children }: { tone: "danger" | "success"; children: ReactNode }) {
  const toneClass = tone === "danger"
    ? "border-red-200 bg-red-50 text-red-700"
    : "border-emerald-200 bg-emerald-50 text-emerald-700";

  return <div className={`mb-3 rounded-md border px-3 py-2 text-sm ${toneClass}`}>{children}</div>;
}
