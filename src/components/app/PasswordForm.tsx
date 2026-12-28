import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/app/Field";
import { PasswordInput } from "@/components/app/PasswordInput";
import { supabase } from "@/integrations/supabase/client";

export const PasswordForm = ({ action, onDone }: { action: string; onDone: () => void }) => {
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) return toast.error(error.message);
    setPassword("");
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field id="new-password" label="New password">
        <PasswordInput id="new-password" autoComplete="new-password" minLength={8} value={password} onChange={setPassword} />
      </Field>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : action}
      </Button>
    </form>
  );
};
