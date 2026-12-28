import { ChoiceCards } from "@/components/app/ChoiceCards";
import type { Frequency } from "@/lib/visions";

export const FrequencyPicker = ({ value, onChange }: { value: Frequency; onChange: (value: Frequency) => void }) => (
  <ChoiceCards
    name="frequency"
    label="How often to track"
    value={value}
    onChange={onChange}
    className="sm:grid-cols-2"
    choices={[
      { value: "daily", label: "Every day", hint: "Best for habits" },
      { value: "weekly", label: "Every week", hint: "Best for longer goals" },
    ]}
  />
);
