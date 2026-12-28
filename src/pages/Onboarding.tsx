import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChoiceCards } from "@/components/app/ChoiceCards";
import { Field } from "@/components/app/Field";
import { FrequencyPicker } from "@/components/app/FrequencyPicker";
import { celebrate } from "@/components/motion/confetti";
import { useProfile, useVisionActions, type NewGoal } from "@/hooks/useWorkspace";
import { parseAmount, VISION_TYPES, type Frequency, type VisionType } from "@/lib/visions";
import { cn } from "@/lib/utils";

const MAX_GOALS = 5;
const GIVING = [
  { key: "tithe", title: "Tithe" },
  { key: "offering", title: "Offering" },
  { key: "gifts", title: "Gifts to God" },
] as const;
type GivingKey = (typeof GIVING)[number]["key"];

const emptyGoal = () => ({ id: crypto.randomUUID(), title: "", category: "", date: "", target: "" });
type DraftGoal = ReturnType<typeof emptyGoal>;

const STEPS = [
  { title: "What do you want to steward?", hint: "Pick one. You can add the others later." },
  { title: "Write the vision", hint: "A short, plain name works best." },
  { title: "Set your goals", hint: "One is enough to begin. You can add up to five now." },
  { title: "Find your rhythm", hint: "How often do you want to check in?" },
];
const GIVING_STEP = { title: "How do you want to give?", hint: "Choose at least one, with a target if you have one in mind." };

const Onboarding = () => {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const { createVision } = useVisionActions();
  const [[step, direction], setStep] = useState([0, 1]);
  const [type, setType] = useState<VisionType>("gods-will");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [picked, setPicked] = useState<Frequency | null>(null);
  const [goals, setGoals] = useState<DraftGoal[]>(() => [emptyGoal()]);
  const [giving, setGiving] = useState<Record<GivingKey, { on: boolean; amount: string; comment: string }>>({
    tithe: { on: true, amount: "", comment: "" },
    offering: { on: false, amount: "", comment: "" },
    gifts: { on: false, amount: "", comment: "" },
  });

  const isGiving = type === "gods-will";
  const frequency = picked ?? profile?.tracker_default ?? "daily";
  const steps = isGiving ? [STEPS[0], GIVING_STEP, STEPS[3]] : STEPS;
  const isLast = step === steps.length - 1;
  const showGoals = !isGiving && step === 2;

  // Each step starts at its question, even when the last one was scrolled.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  const setGoal = (id: string, changes: Partial<DraftGoal>) =>
    setGoals((all) => all.map((goal) => (goal.id === id ? { ...goal, ...changes } : goal)));

  /** What still has to be fixed on this step, if anything. */
  const problem = () => {
    if (isGiving && step === 1) {
      const chosen = GIVING.filter(({ key }) => giving[key].on);
      if (!chosen.length) return "Choose at least one way to give.";
      if (chosen.some(({ key }) => Number.isNaN(parseAmount(giving[key].amount)))) return "Amounts must be numbers.";
    }
    if (!isGiving && step === 1 && !title.trim()) return "Give your vision a name.";
    if (showGoals) {
      const named = goals.filter((goal) => goal.title.trim());
      if (!named.length) return "Add at least one goal.";
      if (named.some((goal) => Number.isNaN(parseAmount(goal.target)))) return "Target amounts must be numbers.";
    }
    return null;
  };

  const next = () => {
    const issue = problem();
    if (issue) return toast.error(issue);
    if (!isLast) return setStep([step + 1, 1]);
    const newGoals: NewGoal[] = isGiving
      ? GIVING.filter(({ key }) => giving[key].on).map(({ key, title: name }) => ({
          title: name,
          category: giving[key].comment.trim() || null,
          target_value: parseAmount(giving[key].amount),
        }))
      : goals
          .filter((goal) => goal.title.trim())
          .map((goal) => ({
            title: goal.title.trim(),
            category: goal.category.trim() || null,
            target_date: goal.date || null,
            target_value: parseAmount(goal.target),
          }));
    createVision.mutate(
      {
        vision: {
          type,
          title: isGiving ? "My Giving Vision" : title.trim(),
          description: isGiving ? "Track my tithes, offerings, and gifts to God" : description.trim() || null,
          tracker_frequency: frequency,
        },
        goals: newGoals,
      },
      {
        onSuccess: (vision) => {
          celebrate(window.innerWidth / 2, window.innerHeight * 0.55, 150);
          toast.success("Your vision is written");
          navigate(`/app/visions/${vision.id}`, { replace: true });
        },
      },
    );
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div role="img" aria-label={`Step ${step + 1} of ${steps.length}`} className="mb-8 flex gap-2">
        {steps.map((_, i) => (
          <span key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.span className="block h-full rounded-full bg-gold" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5 }} />
          </span>
        ))}
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          next();
        }}
      >
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={`${isGiving}-${step}`}
            initial={{ opacity: 0, x: direction * 70 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -70, transition: { duration: 0.14 } }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <h1 className="text-4xl sm:text-5xl">{steps[step].title}</h1>
            <p className="mb-8 mt-3 text-lg text-muted-foreground">{steps[step].hint}</p>

            {step === 0 && (
              <ChoiceCards
                name="type"
                label="Vision type"
                value={type}
                onChange={(value: VisionType) => setType(value)}
                choices={(Object.keys(VISION_TYPES) as VisionType[]).map((value) => ({
                  value,
                  label: VISION_TYPES[value].label,
                  hint: VISION_TYPES[value].blurb,
                  icon: VISION_TYPES[value].icon,
                  tone: VISION_TYPES[value].bg,
                }))}
              />
            )}

            {step === 1 && isGiving && (
              <div className="space-y-3">
                {GIVING.map(({ key, title: name }) => {
                  const item = giving[key];
                  const set = (changes: Partial<typeof item>) => setGiving((all) => ({ ...all, [key]: { ...all[key], ...changes } }));
                  return (
                    <div key={key} className={cn("rounded-2xl border-2 transition-colors", item.on ? "border-primary bg-accent" : "border-border")}>
                      <label htmlFor={key} className="flex cursor-pointer items-center gap-4 p-4 text-lg font-semibold">
                        <Checkbox id={key} checked={item.on} onCheckedChange={(on) => set({ on: on === true })} className="h-6 w-6 rounded-md" />
                        {name}
                      </label>
                      <AnimatePresence initial={false}>
                        {item.on && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <div className="grid gap-4 p-4 pt-1 sm:grid-cols-[10rem_1fr]">
                              <Field id={`${key}-amount`} label="Target amount">
                                <Input id={`${key}-amount`} inputMode="decimal" placeholder="Optional" value={item.amount} onChange={(e) => set({ amount: e.target.value })} />
                              </Field>
                              <Field id={`${key}-comment`} label="Comment">
                                <Input id={`${key}-comment`} placeholder="Optional" value={item.comment} onChange={(e) => set({ comment: e.target.value })} />
                              </Field>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}

            {step === 1 && !isGiving && (
              <div className="space-y-6">
                <Field id="title" label="Vision name">
                  <Input id="title" autoFocus maxLength={140} placeholder={type === "personal" ? "A steady prayer life" : "Debt free by December"} value={title} onChange={(e) => setTitle(e.target.value)} />
                </Field>
                <Field id="description" label="Why it matters to you (optional)">
                  <Textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
                </Field>
              </div>
            )}

            {showGoals && (
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {goals.map((goal, i) => (
                    <motion.fieldset key={goal.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -50 }} className="panel p-5">
                      <legend className="sr-only">Goal {i + 1}</legend>
                      <div className="flex items-end gap-2">
                        <Field id={`goal-${i}`} label={`Goal ${i + 1}`} className="flex-1">
                          <Input id={`goal-${i}`} maxLength={140} placeholder={type === "personal" ? "Pray before breakfast" : "Save an emergency fund"} value={goal.title} onChange={(e) => setGoal(goal.id, { title: e.target.value })} />
                        </Field>
                        {goals.length > 1 && (
                          <Button type="button" variant="ghost" size="icon" aria-label={`Remove goal ${i + 1}`} onClick={() => setGoals((all) => all.filter((g) => g.id !== goal.id))}>
                            <X aria-hidden />
                          </Button>
                        )}
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <Field id={`goal-${i}-target`} label="Target amount">
                          <Input id={`goal-${i}-target`} inputMode="decimal" placeholder="Optional" value={goal.target} onChange={(e) => setGoal(goal.id, { target: e.target.value })} />
                        </Field>
                        <Field id={`goal-${i}-date`} label="Target date">
                          <Input id={`goal-${i}-date`} type="date" value={goal.date} onChange={(e) => setGoal(goal.id, { date: e.target.value })} />
                        </Field>
                        <Field id={`goal-${i}-category`} label="Category">
                          <Input id={`goal-${i}-category`} placeholder="Optional" value={goal.category} onChange={(e) => setGoal(goal.id, { category: e.target.value })} />
                        </Field>
                      </div>
                    </motion.fieldset>
                  ))}
                </AnimatePresence>
                {goals.length < MAX_GOALS && (
                  <Button type="button" variant="outline" className="w-full" onClick={() => setGoals((all) => [...all, emptyGoal()])}>
                    <Plus aria-hidden /> Add another goal
                  </Button>
                )}
              </div>
            )}

            {isLast && <FrequencyPicker hideLabel value={frequency} onChange={setPicked} />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex justify-between gap-3">
          <Button type="button" variant="outline" size="lg" onClick={() => (step ? setStep([step - 1, -1]) : navigate("/app/dashboard"))}>
            {step ? (
              <>
                <ArrowLeft aria-hidden /> Back
              </>
            ) : (
              "Cancel"
            )}
          </Button>
          <Button type="submit" size="lg" variant="gold" disabled={createVision.isPending}>
            {createVision.isPending ? "Saving…" : isLast ? "Create vision" : "Next"}
            {!createVision.isPending && <ArrowRight aria-hidden />}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Onboarding;
