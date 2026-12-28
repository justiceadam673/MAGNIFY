import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { celebrateFrom } from "@/components/motion/confetti";
import { useVisionActions } from "@/hooks/useWorkspace";
import { formatAmount, parseAmount, type Goal } from "@/lib/visions";

/** Adds to a goal's running total. Reaching the target completes the goal. */
export const AddAmount = ({ goal }: { goal: Goal }) => {
  const { updateGoal } = useVisionActions();
  const [text, setText] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = parseAmount(text);
    if (!amount) return toast.error("Enter an amount above zero.");
    const total = Math.round(((goal.current_value ?? 0) + amount) * 100) / 100;
    const reached = !!goal.target_value && total >= goal.target_value && !goal.completed;
    const form = event.currentTarget;
    updateGoal.mutate(
      { id: goal.id, current_value: total, ...(reached && { completed: true }) },
      {
        onSuccess: () => {
          setText("");
          toast.success(reached ? `${goal.title}: target reached` : `${goal.title} is now at ${formatAmount(total)}`);
          if (reached) celebrateFrom(form, 110);
        },
      },
    );
  };

  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input
        aria-label={`Amount to add to ${goal.title}`}
        inputMode="decimal"
        placeholder="Amount"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 w-28"
      />
      <Button type="submit" variant="secondary" disabled={updateGoal.isPending}>
        <Plus aria-hidden /> Add
      </Button>
    </form>
  );
};
