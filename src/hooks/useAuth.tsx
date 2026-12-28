import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loading } from "@/components/app/Loading";

const AuthContext = createContext<{ session: Session | null; ready: boolean }>({ session: null, ready: false });

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      setReady(true);
      // A reset link can land on any page, depending on the redirect list in Supabase.
      if (event === "PASSWORD_RECOVERY") navigate("/reset-password", { replace: true });
      // Never show one person's records to the next one on a shared device.
      if (event === "SIGNED_OUT") queryClient.clear();
    });
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => setSession(null))
      .finally(() => setReady(true));
    return () => data.subscription.unsubscribe();
    // The router's navigate changes identity on every route change; one subscription is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <AuthContext.Provider value={{ session, ready }}>{children}</AuthContext.Provider>;
};

export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { session, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
};
