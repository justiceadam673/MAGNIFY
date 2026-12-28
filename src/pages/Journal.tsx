import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { Field } from "@/components/app/Field";
import { LoadError } from "@/components/app/LoadError";
import { Loading } from "@/components/app/Loading";
import { useJournalActions, useJournals, useVisions } from "@/hooks/useWorkspace";
import { cn } from "@/lib/utils";
import { VISION_TYPES, type Journal as Entry } from "@/lib/visions";
import { format } from "date-fns";

const MOODS = ["Grateful", "Hopeful", "Peaceful", "Joyful", "Tired", "Struggling"];

const Editor = ({ entry, onClose }: { entry: Entry | null; onClose: () => void }) => {
  const { data: visions = [] } = useVisions();
  const { saveJournal } = useJournalActions();
  const [title, setTitle] = useState(entry?.title ?? "");
  const [body, setBody] = useState(entry?.body ?? "");
  const [mood, setMood] = useState(entry?.mood_tag ?? null);
  const [visionId, setVisionId] = useState(entry?.vision_id ?? "");
  const [leaving, setLeaving] = useState(false);
  const changed = title !== (entry?.title ?? "") || body !== (entry?.body ?? "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return toast.error("Give the entry a title.");
    saveJournal.mutate(
      { id: entry?.id, title: title.trim(), body: body.trim() || null, mood_tag: mood, vision_id: visionId || null },
      {
        onSuccess: () => {
          toast.success("Entry saved");
          onClose();
        },
      },
    );
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && (changed ? setLeaving(true) : onClose())}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{entry ? "Edit entry" : "New entry"}</DialogTitle>
            <DialogDescription>What did you learn today? How did God move?</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-5">
            <Field id="entry-title" label="Title">
              <Input id="entry-title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} required />
            </Field>
            <Field id="entry-body" label="Your reflection">
              <Textarea id="entry-body" rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
            <div role="group" aria-label="Mood" className="flex flex-wrap gap-2">
              {MOODS.map((option) => (
                <motion.button
                  key={option}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  aria-pressed={mood === option}
                  onClick={() => setMood(mood === option ? null : option)}
                  className={cn(
                    "h-11 rounded-full px-4 font-semibold transition-colors",
                    mood === option ? "bg-gold text-gold-foreground" : "bg-muted hover:bg-accent",
                  )}
                >
                  {option}
                </motion.button>
              ))}
            </div>
            {visions.length > 0 && (
              <Field id="entry-vision" label="About a vision (optional)">
                <select
                  id="entry-vision"
                  value={visionId}
                  onChange={(e) => setVisionId(e.target.value)}
                  className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base"
                >
                  <option value="">None</option>
                  {visions.map((vision) => (
                    <option key={vision.id} value={vision.id}>
                      {vision.title}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <Button type="submit" className="w-full" disabled={saveJournal.isPending}>
              {saveJournal.isPending ? "Saving…" : "Save entry"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="Close without saving?"
        description="What you wrote since you opened this entry will be lost."
        action="Discard changes"
        onConfirm={onClose}
      />
    </>
  );
};

const Journal = () => {
  const journals = useJournals();
  const { data: visions = [] } = useVisions();
  const { deleteJournal } = useJournalActions();
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [removing, setRemoving] = useState<Entry | null>(null);
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase();
    return (journals.data ?? []).filter((entry) =>
      [entry.title, entry.body, entry.mood_tag].some((text) => text?.toLowerCase().includes(words)),
    );
  }, [journals.data, query]);

  if (journals.isError) return <LoadError onRetry={() => journals.refetch()} />;
  if (!journals.data) return <Loading />;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-4xl sm:text-5xl">Journal</h1>
          <p className="mt-3 text-lg text-muted-foreground">Write down what God is doing, so you can look back on it.</p>
        </div>
        <Button size="lg" variant="gold" onClick={() => setEditing("new")}>
          <Plus aria-hidden /> New entry
        </Button>
      </div>

      {journals.data.length > 0 && (
        <div className="relative mt-8">
          <Search aria-hidden className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search your journal" placeholder="Search your journal" className="bg-card pl-12" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      )}

      {!journals.data.length && (
        <div className="panel mt-10 p-8 text-center sm:p-14">
          <motion.div initial={{ rotate: -30, x: -40, opacity: 0 }} animate={{ rotate: 0, x: 0, opacity: 1 }} transition={{ type: "spring", delay: 0.2 }}>
            <Pencil aria-hidden className="mx-auto h-12 w-12 text-primary" />
          </motion.div>
          <h2 className="mt-5 text-2xl">The first page is blank</h2>
          <p className="mt-2 text-muted-foreground">A line or two is enough: a prayer, an answer, a lesson.</p>
        </div>
      )}
      {journals.data.length > 0 && !shown.length && (
        <p className="mt-10 text-center text-muted-foreground">No entry mentions “{query}”.</p>
      )}

      <ul className="mt-6 space-y-5">
        <AnimatePresence initial={false}>
          {shown.map((entry) => {
            const vision = visions.find((item) => item.id === entry.vision_id);
            return (
              <motion.li key={entry.id} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }}>
                <article className="panel p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-2xl [overflow-wrap:anywhere]">{entry.title}</h2>
                      <p className="mt-1 flex flex-wrap gap-x-4 text-[0.95rem] text-muted-foreground">
                        {entry.created_at && <span>{format(new Date(entry.created_at), "EEEE, MMMM d, yyyy")}</span>}
                        {entry.mood_tag && <span className="font-semibold text-foreground">{entry.mood_tag}</span>}
                        {vision && <span className={cn("font-semibold", VISION_TYPES[vision.type].text)}>{vision.title}</span>}
                      </p>
                    </div>
                    <div className="flex shrink-0">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${entry.title}`} onClick={() => setEditing(entry)}>
                        <Pencil aria-hidden />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${entry.title}`} onClick={() => setRemoving(entry)}>
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                  </div>
                  {entry.body && <p className="mt-4 whitespace-pre-wrap text-lg leading-relaxed [overflow-wrap:anywhere]">{entry.body}</p>}
                </article>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {editing && <Editor entry={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Delete this entry?"
        description="This can't be undone."
        action="Delete"
        onConfirm={() => {
          deleteJournal.mutate(removing!.id, { onSuccess: () => toast.success("Entry deleted") });
          setRemoving(null);
        }}
      />
    </div>
  );
};

export default Journal;
