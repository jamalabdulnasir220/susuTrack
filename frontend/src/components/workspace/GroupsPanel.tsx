import { ChevronRight, Plus, Users } from "lucide-react";
import { FrequencySelect, Panel } from "../ui";
import { currency } from "../../lib/formatters";
import type { CreateGroupPayload, Group } from "../../types";

type GroupsPanelProps = {
  form: CreateGroupPayload;
  groups: Group[];
  saving: boolean;
  selectedGroupId: string;
  onCreate: (event: React.FormEvent<HTMLFormElement>) => void;
  onFormChange: (form: CreateGroupPayload) => void;
  onSelect: (groupId: string) => void;
};

export function GroupsPanel({
  form,
  groups,
  saving,
  selectedGroupId,
  onCreate,
  onFormChange,
  onSelect,
}: GroupsPanelProps) {
  return (
    <Panel title="Groups" icon={<Users size={18} />}>
      <form onSubmit={onCreate} className="space-y-3">
        <input
          className="input"
          placeholder="Group name"
          value={form.name}
          onChange={(event) => onFormChange({ ...form, name: event.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            className="input"
            type="number"
            min="1"
            placeholder="Contribution amount"
            value={form.contributionAmount}
            onChange={(event) => onFormChange({
              ...form,
              contributionAmount: Number(event.target.value),
            })}
            required
          />
          <input
            className="input"
            type="date"
            value={form.startDate}
            onChange={(event) => onFormChange({ ...form, startDate: event.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FrequencySelect
            value={form.contributionFrequency}
            onChange={(value) => onFormChange({ ...form, contributionFrequency: value })}
          />
          <FrequencySelect
            value={form.collectionFrequency}
            onChange={(value) => onFormChange({ ...form, collectionFrequency: value })}
          />
        </div>
        <button className="button-primary w-full" disabled={saving} type="submit">
          <Plus size={16} />
          {saving ? "Saving" : "New group"}
        </button>
      </form>

      <div className="mt-4 space-y-2">
        {groups.map((group) => (
          <button
            className={`group-row ${group._id === selectedGroupId ? "group-row-active" : ""}`}
            key={group._id}
            type="button"
            onClick={() => onSelect(group._id)}
          >
            <span>
              <span className="block font-medium">{group.name}</span>
              <span className="text-sm text-slate-500">{currency.format(group.contributionAmount)}</span>
            </span>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
    </Panel>
  );
}
