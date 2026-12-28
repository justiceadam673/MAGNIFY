import { useState, type FormEvent, type MouseEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, CalendarDays, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AddAmount } from "@/components/app/AddAmount";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { Field } from "@/components/app/Field";
import { FrequencyPicker } from "@/components/app/FrequencyPicker";
import { GoalDialog } from "@/components/app/GoalDialog";
import { LoadError } from "@/components/app/LoadError";
import { Loading } from "@/components/app/Loading";
import { CountUp, Meter, Ring, Tick } from "@/components/motion";
import { celebrateFrom } from "@/components/motion/confetti";
import { useEntries, useVisionActions, useVisions } from "@/hooks/useWorkspace";
import { showDay, today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import {
  formatAmount,
  goalProgress,
  VISION_TYPES,
  visionProgress,
  type Entry,
  type Frequency,
  type Goal,
  type Vision,
} from "@/lib/visions";

const HISTORY_STEP = 5;

const EditVision = ({ vision, onClose }: { vision: Vision; onClose: () => void }) => {
  const { updateVision } = useVisionActions();
  const [title, setTitle] = useState(vision.title);
  const [description, setDescription] = useState(vision.description ?? "");
  const [frequency, setFrequency] = useState<Frequency>(vision.tracker_frequency ?? "daily");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return toast.error("Give the vision a title.");
    updateVision.mutate(
      { id: vision.id, title: title.trim(), description: description.trim() || null, tracker_frequency: frequency },
      {
        onSuccess: () => {
          toast.success("Vision updated");
          onClose();
        },
      },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit vision</DialogTitle>
          <DialogDescription>Your goals and history stay as they are.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-5">
          <Field id="vision-title" label="Title">
            <Input
              id="vision-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              required
            />
          </Field>
          <Field id="vision-description" label="Description (optional)">
            <Textarea
              id="vision-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <FrequencyPicker value={frequency} onChange={setFrequency} />
          <Button type="submit" className="w-full" disabled={updateVision.isPending}>
            {updateVision.isPending ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const VisionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const visions = useVisions();
  const { data: entries = [] } = useEntries();
  const { updateGoal, deleteGoal, deleteVision } = useVisionActions();
  const [goalForm, setGoalForm] = useState<{ open: boolean; goal: Goal | null }>({ open: false, goal: null });
  const [historyDays, setHistoryDays] = useState(HISTORY_STEP);
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState<Goal | "vision" | null>(null);

  if (visions.isError) return <LoadError onRetry={() => visions.refetch()} />;
  if (!visions.data) return <Loading />;
  const vision = visions.data.find((item) => item.id === id);
  if (!vision) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-4xl">This vision isn't here</h1>
        <p className="mt-3 text-muted-foreground">It may have been deleted, or it belongs to another account.</p>
        <Button asChild className="mt-6">
          <Link to="/app/dashboard">Go home</Link>
        </Button>
      </div>
    );
  }

  const type = VISION_TYPES[vision.type];
  const progress = visionProgress(vision.goals);
  const goalTitles = new Map(vision.goals.map((goal) => [goal.id, goal.title]));
  const history = new Map<string, Entry[]>();
  for (const entry of entries) {
    if (goalTitles.has(entry.goal_id)) history.set(entry.date, [...(history.get(entry.date) ?? []), entry]);
  }

  const toggle = (event: MouseEvent<HTMLButtonElement>, goal: Goal) => {
    if (!goal.completed) celebrateFrom(event.currentTarget, 90);
    updateGoal.mutate({ id: goal.id, completed: !goal.completed });
  };

  const remove = () => {
    if (removing === "vision") {
      deleteVision.mutate(vision, {
        onSuccess: () => {
          toast.success("Vision deleted");
          navigate("/app/dashboard", { replace: true });
        },
      });
    } else if (removing) deleteGoal.mutate(removing.id, { onSuccess: () => toast.success("Goal deleted") });
    setRemoving(null);
  };

  return (
    <div>
      <Link
        to="/app/dashboard"
        className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="h-5 w-5" /> All visions
      </Link>

      <section
        className={cn(
          "grid items-center gap-8 rounded-[2rem] p-6 text-on-vision sm:p-10 md:grid-cols-[1fr_auto]",
          type.bg,
        )}
      >
        <div>
          <p className="flex items-center gap-2 font-semibold">
            <type.icon aria-hidden className="h-5 w-5" /> {type.label}, tracked {vision.tracker_frequency ?? "daily"}
          </p>
          <h1 className="mt-3 text-4xl [overflow-wrap:anywhere] sm:text-5xl">{vision.title}</h1>
          {vision.description && <p className="mt-3 max-w-xl text-lg [overflow-wrap:anywhere]">{vision.description}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <Button variant="outline" className="border-current hover:bg-white/20" onClick={() => setEditing(true)}>
              <Pencil aria-hidden /> Edit
            </Button>
            <Button
              variant="outline"
              className="border-current hover:bg-white/20"
              onClick={() => setRemoving("vision")}
            >
              <Trash2 aria-hidden /> Delete
            </Button>
          </div>
        </div>
        <Ring
          value={progress}
          size={172}
          stroke={17}
          color="currentColor"
          track="hsl(var(--on-vision) / 0.22)"
          label="Vision progress"
        >
          <span className="text-4xl font-extrabold">
            <CountUp value={progress} suffix="%" />
          </span>
        </Ring>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.7fr_1fr]">
        <section>
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-3xl">Goals</h2>
            <Button onClick={() => setGoalForm({ open: true, goal: null })}>
              <Plus aria-hidden /> Add goal
            </Button>
          </div>
          {!vision.goals.length && (
            <p className="panel p-8 text-muted-foreground">
              No goals yet. Add one small enough to finish, and this vision starts to move.
            </p>
          )}
          <ul className="space-y-4">
            <AnimatePresence initial={false}>
              {vision.goals.map((goal) => {
                const overdue = !goal.completed && goal.target_date && goal.target_date.slice(0, 10) < today();
                return (
                  <motion.li
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, x: -60 }}
                    className="panel p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <button
                        type="button"
                        aria-pressed={!!goal.completed}
                        aria-label={`${goal.title}: complete`}
                        onClick={(event) => toggle(event, goal)}
                        className={cn(
                          "grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition-colors",
                          goal.completed
                            ? `border-transparent text-on-vision ${type.bg}`
                            : "border-input hover:border-foreground",
                        )}
                      >
                        {goal.completed && <Tick className="h-6 w-6" />}
                      </button>
                      <div className="min-w-0 flex-1 pt-2">
                        <h3
                          className={cn(
                            "text-xl [overflow-wrap:anywhere]",
                            goal.completed && "text-muted-foreground line-through",
                          )}
                        >
                          {goal.title}
                        </h3>
                        {(goal.category || goal.target_date) && (
                          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem] text-muted-foreground">
                            {goal.category && <span className="[overflow-wrap:anywhere]">{goal.category}</span>}
                            {goal.target_date && (
                              <span
                                className={cn("flex items-center gap-1.5", overdue && "font-semibold text-destructive")}
                              >
                                <CalendarDays aria-hidden className="h-4 w-4" />
                                {overdue ? "Was due" : "Due"} {showDay(goal.target_date)}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${goal.title}`}
                          onClick={() => setGoalForm({ open: true, goal })}
                        >
                          <Pencil aria-hidden />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${goal.title}`}
                          onClick={() => setRemoving(goal)}
                        >
                          <Trash2 aria-hidden />
                        </Button>
                      </div>
                    </div>
                    {!!goal.target_value && (
                      <div className="mt-4 space-y-3 sm:pl-[3.75rem]">
                        <Meter value={goalProgress(goal)} color={type.color} label={`${goal.title} progress`} />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="tabular-nums">
                            <strong>{formatAmount(goal.current_value)}</strong> of {formatAmount(goal.target_value)}
                          </span>
                          {!goal.completed && <AddAmount goal={goal} />}
                        </div>
                      </div>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </section>

        <section>
          <div className="mb-5 flex min-h-11 items-center justify-between gap-4">
            <h2 className="text-3xl">History</h2>
            <Link to="/app/tracker" className="flex min-h-11 items-center font-semibold text-primary hover:underline">
              Track today
            </Link>
          </div>
          {history.size ? (
            <div className="panel px-5 py-2">
              <ol className="divide-y divide-border">
                {[...history].slice(0, historyDays).map(([day, dayEntries]) => (
                  <li key={day} className="py-4">
                    <h3 className="font-sans text-base font-bold tracking-normal">{showDay(day, "EEEE, MMMM d")}</h3>
                    <ul className="mt-2 space-y-2">
                      {dayEntries.map((entry) => (
                        <li key={entry.id} className="flex gap-3">
                          <span
                            aria-hidden
                            className={cn(
                              "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-on-vision",
                              entry.status === "done" ? type.bg : "border-2 border-input",
                            )}
                          >
                            {entry.status === "done" && <Tick className="h-3.5 w-3.5" />}
                          </span>
                          <div className="min-w-0 [overflow-wrap:anywhere]">
                            <p>
                              {goalTitles.get(entry.goal_id)}
                              {entry.status !== "done" && (
                                <span className="text-muted-foreground">
                                  , {entry.status === "skipped" ? "skipped" : "partly done"}
                                </span>
                              )}
                              {entry.status === "done" && <span className="sr-only">, done</span>}
                            </p>
                            {entry.note && <p className="text-muted-foreground">{entry.note}</p>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              {history.size > historyDays && (
                <Button
                  variant="ghost"
                  className="mb-2 w-full"
                  onClick={() => setHistoryDays((days) => days + HISTORY_STEP * 2)}
                >
                  Show earlier days
                </Button>
              )}
            </div>
          ) : (
            <p className="panel p-6 text-muted-foreground">Days you track will be listed here, with your notes.</p>
          )}
        </section>
      </div>

      <GoalDialog
        visionId={vision.id}
        goal={goalForm.goal}
        open={goalForm.open}
        onOpenChange={(open) => setGoalForm((form) => ({ ...form, open }))}
      />
      {editing && <EditVision vision={vision} onClose={() => setEditing(false)} />}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={removing === "vision" ? "Delete this vision?" : `Delete ${removing?.title ?? "this goal"}?`}
        description={
          removing === "vision"
            ? "Its goals and tracking history go with it. Journal entries are kept. This can't be undone."
            : "Its tracking history goes with it. This can't be undone."
        }
        action="Delete"
        onConfirm={remove}
      />
    </div>
  );
};

export default VisionDetail;
