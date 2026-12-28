import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { Download, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/app/Field";
import { FrequencyPicker } from "@/components/app/FrequencyPicker";
import { PasswordForm } from "@/components/app/PasswordForm";
import { useAuth } from "@/hooks/useAuth";
import { useEntries, useJournals, useProfile, useSaveProfile, useVisions } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { today } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Frequency } from "@/lib/visions";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "Auto", icon: Monitor },
];

const Section = ({ title, hint, children }: { title: string; hint: string; children: ReactNode }) => (
  <section className="grid gap-6 border-t border-border py-10 md:grid-cols-[15rem_1fr]">
    <div>
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-muted-foreground">{hint}</p>
    </div>
    <div className="max-w-xl">{children}</div>
  </section>
);

const Settings = () => {
  const { session } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { data: profile, name } = useProfile();
  const save = useSaveProfile();
  const visions = useVisions();
  const entries = useEntries();
  const journals = useJournals();
  const [displayName, setDisplayName] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const exportReady = !!visions.data && !!entries.data && !!journals.data;

  useEffect(() => {
    if (profile === undefined) return;
    setDisplayName(name);
    setFrequency(profile?.tracker_default ?? "daily");
  }, [profile, name]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate(
      { display_name: displayName.trim() || null, tracker_default: frequency },
      { onSuccess: () => toast.success("Profile saved") },
    );
  };

  const exportData = () => {
    const data = { exported: new Date().toISOString(), visions: visions.data, tracking: entries.data, journal: journals.data };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `magnify-${today()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return toast.error("Could not sign out. Check your connection and try again.");
    navigate("/", { replace: true });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-10 text-4xl sm:text-5xl">Settings</h1>
      <Section title="Profile" hint="What Magnify calls you, and how new visions start.">
        <form onSubmit={submit} className="space-y-5">
          <Field id="display-name" label="Name">
            <Input id="display-name" value={displayName} maxLength={80} autoComplete="name" onChange={(e) => setDisplayName(e.target.value)} />
          </Field>
          <Field id="email" label="Email">
            <Input id="email" value={session?.user.email ?? ""} readOnly className="text-muted-foreground" />
          </Field>
          <FrequencyPicker value={frequency} onChange={setFrequency} />
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </Section>
      <Section title="Appearance" hint="Auto follows your device. Saved on this device only.">
        <div role="group" aria-label="Theme" className="flex rounded-full bg-muted p-1.5">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={theme === value}
              onClick={() => setTheme(value)}
              className={cn(
                "relative flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-2 text-[0.95rem] font-semibold",
                theme === value ? "text-gold-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {theme === value && <motion.span layoutId="theme" className="absolute inset-0 rounded-full bg-gold" />}
              <Icon aria-hidden className="relative h-5 w-5 shrink-0" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Password" hint="At least 8 characters.">
        <PasswordForm action="Change password" onDone={() => toast.success("Password changed")} />
      </Section>
      <Section title="Your data" hint="A copy of your visions, journal and the last year of tracking.">
        <Button variant="outline" onClick={exportData} disabled={!exportReady}>
          <Download aria-hidden /> Download my data
        </Button>
      </Section>
      <Section title="Sign out" hint="Your workbook stays saved to your account.">
        <Button variant="outline" onClick={signOut}>
          <LogOut aria-hidden /> Sign out
        </Button>
      </Section>
    </div>
  );
};

export default Settings;
