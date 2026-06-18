import { Banknote, CalendarDays, Check, ReceiptText } from "lucide-react";
import { StatCard } from "../ui";
import { currency } from "../../lib/formatters";
import type { Summary } from "../../types";

export function StatsGrid({ summary }: { summary: Summary | null }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Expected" value={currency.format(summary?.totals.expectedContribution ?? 0)} icon={<CalendarDays size={18} />} tone="cyan" />
      <StatCard label="Paid" value={currency.format(summary?.totals.paid ?? 0)} icon={<Banknote size={18} />} tone="emerald" />
      <StatCard label="Pending" value={currency.format(summary?.totals.pending ?? 0)} icon={<ReceiptText size={18} />} tone="amber" />
      <StatCard label="Collected" value={currency.format(summary?.totals.collected ?? 0)} icon={<Check size={18} />} tone="rose" />
    </div>
  );
}
