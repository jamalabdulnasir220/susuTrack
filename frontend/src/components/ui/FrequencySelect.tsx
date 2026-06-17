import type { Frequency } from "../../types";

export function FrequencySelect({ value, onChange }: { value: Frequency; onChange: (value: Frequency) => void }) {
  return (
    <select className="input" value={value} onChange={(event) => onChange(event.target.value as Frequency)}>
      <option value="weekly">Weekly</option>
      <option value="biweekly">Biweekly</option>
      <option value="monthly">Monthly</option>
    </select>
  );
}
