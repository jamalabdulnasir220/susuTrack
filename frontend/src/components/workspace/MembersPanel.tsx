import { Plus, Users } from "lucide-react";
import { DataList, Field, ListRow, Panel } from "../ui";
import type { CreateMemberPayload, Member } from "../../types";

type MembersPanelProps = {
  form: CreateMemberPayload;
  members: Member[];
  saving: boolean;
  selectedGroupId: string;
  onCreate: (event: React.FormEvent<HTMLFormElement>) => void;
  onFormChange: (form: CreateMemberPayload) => void;
};

export function MembersPanel({
  form,
  members,
  saving,
  selectedGroupId,
  onCreate,
  onFormChange,
}: MembersPanelProps) {
  return (
    <Panel title="Members" icon={<Users size={18} />}>
      <form onSubmit={onCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_120px_auto] sm:items-end">
        <Field compact label="Name">
          <input
            className="input"
            placeholder="Member name"
            value={form.name}
            onChange={(event) => onFormChange({ ...form, name: event.target.value })}
            required
          />
        </Field>
        <Field compact label="Phone">
          <input
            className="input"
            placeholder="Phone number"
            value={form.phone}
            onChange={(event) => onFormChange({ ...form, phone: event.target.value })}
            required
          />
        </Field>
        <Field compact label="Order">
          <input
            className="input"
            type="number"
            min="1"
            value={form.collectionOrder}
            onChange={(event) => onFormChange({
              ...form,
              collectionOrder: Number(event.target.value),
            })}
            required
          />
        </Field>
        <button className="button-secondary" disabled={!selectedGroupId || saving} type="submit" aria-label="Add member" title="Add member">
          <Plus size={16} />
        </button>
      </form>

      <DataList emptyLabel="No members">
        {members.map((member) => (
          <ListRow key={member._id} title={member.name} subtitle={member.phone}>
            <span className="badge">#{member.collectionOrder}</span>
            {member.hasCollected && <span className="badge badge-green">Collected</span>}
          </ListRow>
        ))}
      </DataList>
    </Panel>
  );
}
