import { Banknote, Plus } from "lucide-react";
import { DataList, ListRow, Panel } from "../ui";
import { currency, getMemberName } from "../../lib/formatters";
import type { Collection, CreateCollectionPayload, Member } from "../../types";

type CollectionsPanelProps = {
  collections: Collection[];
  form: CreateCollectionPayload;
  members: Member[];
  saving: boolean;
  selectedGroupId: string;
  onCreate: (event: React.FormEvent<HTMLFormElement>) => void;
  onFormChange: (form: CreateCollectionPayload) => void;
};

export function CollectionsPanel({
  collections,
  form,
  members,
  saving,
  selectedGroupId,
  onCreate,
  onFormChange,
}: CollectionsPanelProps) {
  return (
    <Panel title="Collections" icon={<Banknote size={18} />}>
      <form onSubmit={onCreate} className="grid grid-cols-2 gap-2 lg:grid-cols-[1fr_110px_80px_90px_auto]">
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
          value={form.amountCollected}
          onChange={(event) => onFormChange({
            ...form,
            amountCollected: Number(event.target.value),
          })}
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
        <button className="button-secondary" disabled={!selectedGroupId || saving} type="submit">
          <Plus size={16} />
        </button>
      </form>

      <DataList emptyLabel="No collections">
        {collections.slice(0, 8).map((collection) => (
          <ListRow
            key={collection._id}
            title={getMemberName(collection.memberId)}
            subtitle={`${collection.month}/${collection.year}`}
          >
            <span className="font-medium">{currency.format(collection.amountCollected)}</span>
          </ListRow>
        ))}
      </DataList>
    </Panel>
  );
}
