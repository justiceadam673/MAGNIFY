import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/app/Field";
import { useVisionActions } from "@/hooks/useWorkspace";
import { parseAmount, type Goal } from "@/lib/visions";

/** Adds a goal to a vision, or edits the one it is given. */
export const GoalDialog = ({
  visionId,
  goal,
  open,
  onOpenChange,
}: {
  visionId: string;
  goal: Goal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const { addGoal, updateGoal } = useVisionActions();
  const [form, setForm] = useState({ title: "", category: "", date: "", current: "", target: "" });
  const saving = addGoal.isPending || updateGoal.isPending;

  useEffect(() => {
    if (!open) return;
    setForm({
      title: goal?.title ?? "",
      category: goal?.category ?? "",
      date: goal?.target_date?.slice(0, 10) ?? "",
      current: goal?.current_value ? String(goal.current_value) : "",
      target: goal?.target_value ? String(goal.target_value) : "",
    });
  }, [open, goal]);

  const set = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((previous) => ({ ...previous, [field]: event.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const target = parseAmount(form.target);
    const current = parseAmount(form.current);
    if (!form.title.trim()) return toast.error("Give the goal a title.");
    if (Number.isNaN(target) || Number.isNaN(current)) return toast.error("Amounts must be numbers, zero or more.");
    const values = {
      title: form.title.trim(),
      category: form.category.trim() || null,
      target_date: form.date || null,
      target_value: target,
      current_value: current ?? 0,
    };
    const onSuccess = () => {
      toast.success(goal ? "Goal updated" : "Goal added");
      onOpenChange(false);
    };
    if (goal) updateGoal.mutate({ id: goal.id, ...values }, { onSuccess });
    else addGoal.mutate({ vision_id: visionId, ...values }, { onSuccess });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{goal ? "Edit goal" : "Add a goal"}</DialogTitle>
          <DialogDescription>Add a target amount if you want to measure progress along the way.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <Field id="goal-title" label="Title">
            <Input id="goal-title" value={form.title} onChange={set("title")} maxLength={140} required />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="goal-target" label="Target amount (optional)">
              <Input id="goal-target" inputMode="decimal" value={form.target} onChange={set("target")} />
            </Field>
            <Field id="goal-current" label="So far">
              <Input id="goal-current" inputMode="decimal" placeholder="0" value={form.current} onChange={set("current")} />
            </Field>
            <Field id="goal-category" label="Category (optional)">
              <Input id="goal-category" value={form.category} onChange={set("category")} />
            </Field>
            <Field id="goal-date" label="Target date (optional)">
              <Input id="goal-date" type="date" value={form.date} onChange={set("date")} />
            </Field>
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? "Saving…" : goal ? "Save changes" : "Add goal"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
