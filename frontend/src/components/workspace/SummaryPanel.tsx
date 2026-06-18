import { CircleDollarSign } from "lucide-react";
import { MiniSummary, Panel } from "../ui";
import { currency, getMemberName } from "../../lib/formatters";
import type { Payment, Summary } from "../../types";

type SummaryPanelProps = {
  paidPayments: Payment[];
  summary: Summary | null;
};

export function SummaryPanel({ paidPayments, summary }: SummaryPanelProps) {
  return (
    <Panel title="Summary" icon={<CircleDollarSign size={18} />}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MiniSummary label="Members paid" value={`${summary?.paymentStatus.paidMemberCount ?? 0}/${summary?.totals.members ?? 0}`} />
        <MiniSummary label="Unpaid" value={String(summary?.paymentStatus.unpaidMemberCount ?? 0)} />
        <MiniSummary label="Pending records" value={String(summary?.paymentStatus.pendingPaymentCount ?? 0)} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <p className="section-label">Next collection</p>
          <div className="mt-2 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
            <p className="font-semibold text-slate-950">{summary?.nextMemberToCollect?.name ?? "None"}</p>
            <p className="text-sm text-slate-500">
              {summary?.nextMemberToCollect
                ? `Order #${summary.nextMemberToCollect.collectionOrder}`
                : "Cycle complete"}
            </p>
          </div>
        </div>
        <div>
          <p className="section-label">Unpaid members</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {summary?.unpaidMembers.length ? summary.unpaidMembers.map((member) => (
              <span className="badge badge-amber" key={member._id}>{member.name}</span>
            )) : <span className="text-sm text-slate-500">None</span>}
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {paidPayments.slice(0, 5).map((payment) => (
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3 last:border-0" key={payment._id}>
            <span className="text-sm">{getMemberName(payment.memberId)}</span>
            <span className="text-sm font-medium">{currency.format(payment.amount)}</span>
          </div>
        ))}
        {paidPayments.length === 0 && (
          <div className="px-3 py-6 text-center text-sm text-slate-500">No paid payments</div>
        )}
      </div>
    </Panel>
  );
}
