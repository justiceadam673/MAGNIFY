import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { Loading } from "@/components/app/Loading";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, RequireAuth } from "@/hooks/useAuth";
import Landing from "@/pages/Landing";

const AppShell = lazy(() => import("@/components/app/AppShell").then((module) => ({ default: module.AppShell })));
const Auth = lazy(() => import("@/pages/Auth"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Onboarding = lazy(() => import("@/pages/Onboarding"));
const VisionDetail = lazy(() => import("@/pages/VisionDetail"));
const Tracker = lazy(() => import("@/pages/Tracker"));
const Journal = lazy(() => import("@/pages/Journal"));
const Settings = lazy(() => import("@/pages/Settings"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

const TITLES: [prefix: string, title: string][] = [
  ["/login", "Sign in"],
  ["/signup", "Create your account"],
  ["/forgot-password", "Reset your password"],
  ["/reset-password", "Choose a new password"],
  ["/app/dashboard", "Home"],
  ["/app/onboarding", "New vision"],
  ["/app/visions", "Vision"],
  ["/app/tracker", "Track"],
  ["/app/journal", "Journal"],
  ["/app/settings", "Settings"],
];

const RouteEffects = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const title = TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1];
    document.title = title ? `${title} | Magnify` : "Magnify: a workbook for Christian stewards";
  }, [pathname]);
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <Toaster />
        <BrowserRouter>
          <AuthProvider>
            <RouteEffects />
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Auth mode="login" />} />
                <Route path="/signup" element={<Auth mode="signup" />} />
                <Route path="/forgot-password" element={<Auth mode="forgot" />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route
                  path="/app"
                  element={
                    <RequireAuth>
                      <AppShell />
                    </RequireAuth>
                  }
                >
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="onboarding" element={<Onboarding />} />
                  <Route path="visions/:id" element={<VisionDetail />} />
                  <Route path="tracker" element={<Tracker />} />
                  <Route path="journal" element={<Journal />} />
                  <Route path="settings" element={<Settings />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </MotionConfig>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
