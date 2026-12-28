import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthFrame } from "@/components/app/AuthFrame";
import { Field } from "@/components/app/Field";
import { PasswordInput } from "@/components/app/PasswordInput";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type Mode = "login" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; hint: string; action: string; busy: string }> = {
  login: { title: "Welcome back", hint: "Sign in to your workbook.", action: "Sign in", busy: "Signing in…" },
  signup: {
    title: "Start your workbook",
    hint: "It's free, and takes under a minute.",
    action: "Create account",
    busy: "Creating account…",
  },
  forgot: {
    title: "Reset your password",
    hint: "We'll email you a link to choose a new one.",
    action: "Send the link",
    busy: "Sending…",
  },
};

const linkClass = "inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline";

const Auth = ({ mode }: { mode: Mode }) => {
  const { session } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/app/dashboard";
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [sentFor, setSentFor] = useState<Mode | null>(null);
  const copy = COPY[mode];

  if (session) return <Navigate to={from} replace />;

  const set = (field: keyof typeof form) => (value: string) => setForm((previous) => ({ ...previous, [field]: value }));
  const email = form.email.trim();

  const send = async () => {
    if (mode === "login") return supabase.auth.signInWithPassword({ email, password: form.password });
    if (mode === "forgot") {
      return supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    }
    return supabase.auth.signUp({
      email,
      password: form.password,
      options: {
        data: { full_name: form.name.trim(), phone: form.phone.trim() },
        emailRedirectTo: `${window.location.origin}/app/dashboard`,
      },
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { data, error } = await send();
      if (error) throw error;
      // With email confirmation on, signing up returns no session until the link is opened.
      if (mode === "forgot" || (mode === "signup" && !(data as { session: unknown }).session)) setSentFor(mode);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      toast.error(
        !message || /fetch|network/i.test(message)
          ? "We couldn't reach the server. Check your connection and try again."
          : message,
      );
    } finally {
      setBusy(false);
    }
  };

  if (sentFor === mode) {
    return (
      <AuthFrame
        title="Check your email"
        hint={
          mode === "signup"
            ? `Open the link we sent to ${email} to finish creating your account.`
            : `If ${email} has an account, a link to choose a new password is on its way.`
        }
      >
        <MailCheck aria-hidden className="mb-6 h-14 w-14 text-primary" />
        <p className="text-muted-foreground">Nothing after a few minutes? Look in your spam folder.</p>
        <button type="button" className={linkClass} onClick={() => setSentFor(null)}>
          Use a different email
        </button>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title={copy.title} hint={copy.hint}>
      <form onSubmit={submit} className="space-y-5">
        {mode === "signup" && (
          <>
            <Field id="name" label="Full name">
              <Input id="name" autoComplete="name" required value={form.name} onChange={(e) => set("name")(e.target.value)} />
            </Field>
            <Field id="phone" label="Phone number">
              <Input id="phone" type="tel" autoComplete="tel" required value={form.phone} onChange={(e) => set("phone")(e.target.value)} />
            </Field>
          </>
        )}
        <Field id="email" label="Email">
          <Input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => set("email")(e.target.value)} />
        </Field>
        {mode !== "forgot" && (
          <Field id="password" label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
            <PasswordInput
              id="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={mode === "signup" ? 8 : undefined}
              value={form.password}
              onChange={set("password")}
            />
          </Field>
        )}
        {mode === "login" && (
          <Link to="/forgot-password" className={linkClass}>
            Forgot your password?
          </Link>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? copy.busy : copy.action}
        </Button>
      </form>
      <p className="mt-6 text-muted-foreground">
        {mode === "login" ? "New to Magnify? " : "Already have an account? "}
        <Link to={mode === "login" ? "/signup" : "/login"} state={location.state} className={linkClass}>
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </AuthFrame>
  );
};

export default Auth;
