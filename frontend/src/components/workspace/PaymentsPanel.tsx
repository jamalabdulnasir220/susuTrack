import { Plus, ReceiptText } from "lucide-react";
import { DataList, ListRow, Panel } from "../ui";
import { currency, getMemberName } from "../../lib/formatters";
import type { CreatePaymentPayload, Member, Payment } from "../../types";

type PaymentsPanelProps = {
  form: CreatePaymentPayload;
  members: Member[];
  payments: Payment[];
  savingKey: string;
  selectedGroupId: string;
  onCreate: (event: React.FormEvent<HTMLFormElement>) => void;
  onFormChange: (form: CreatePaymentPayload) => void;
  onMarkPaid: (paymentId: string) => void;
};

export function PaymentsPanel({
  form,
  members,
  payments,
  savingKey,
  selectedGroupId,
  onCreate,
  onFormChange,
  onMarkPaid,
}: PaymentsPanelProps) {
  return (
    <Panel title="Payments" icon={<ReceiptText size={18} />}>
      <form onSubmit={onCreate} className="grid grid-cols-2 gap-2 lg:grid-cols-[1fr_100px_80px_80px_90px_auto]">
        <select
          className="input col-span-2 lg:col-span-1"
          value={form.memberId}
          onChange={(event) => onFormChange({ ...form, memberId: event.target.value })}
          required
        >
          <option value="">Member</option>
          {members.map((member) => (
            <option key={member._id} value={member._id}>{member.name}</option>
          ))}
        </select>
        <input
          className="input"
          type="number"
          min="1"
          value={form.amount}
          onChange={(event) => onFormChange({ ...form, amount: Number(event.target.value) })}
          required
        />
        <input
          className="input"
          type="number"
          min="1"
          max="53"
          value={form.week}
          onChange={(event) => onFormChange({ ...form, week: Number(event.target.value) })}
          required
        />
        <input
          className="input"
          type="number"
          min="1"
          max="12"
          value={form.month}
          onChange={(event) => onFormChange({ ...form, month: Number(event.target.value) })}
          required
        />
        <input
          className="input"
          type="number"
          min="2000"
          value={form.year}
          onChange={(event) => onFormChange({ ...form, year: Number(event.target.value) })}
          required
        />
        <button className="button-secondary" disabled={!selectedGroupId || savingKey === "payment"} type="submit">
          <Plus size={16} />
        </button>
      </form>

      <DataList emptyLabel="No payments">
        {payments.slice(0, 8).map((payment) => (
          <ListRow
            key={payment._id}
            title={getMemberName(payment.memberId)}
            subtitle={`Week ${payment.week}, ${payment.month}/${payment.year}`}
          >
            <span className="font-medium">{currency.format(payment.amount)}</span>
            {payment.status === "pending" ? (
              <button
                className="button-compact"
                type="button"
                onClick={() => onMarkPaid(payment._id)}
                disabled={savingKey === payment._id}
              >
                Pay
              </button>
            ) : (
              <span className="badge badge-green">Paid</span>
            )}
          </ListRow>
        ))}
      </DataList>
    </Panel>
  );
}
