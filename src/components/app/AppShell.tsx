import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CalendarCheck, House, NotebookPen, Plus, Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { DialogTitle } from "@/components/ui/dialog";
import { Loading } from "@/components/app/Loading";
import { Logo } from "@/components/app/Logo";
import { useVisions } from "@/hooks/useWorkspace";
import { cn } from "@/lib/utils";
import { VISION_TYPES } from "@/lib/visions";

const LINKS = [
  { to: "/app/dashboard", label: "Home", icon: House },
  { to: "/app/tracker", label: "Track", icon: CalendarCheck },
  { to: "/app/journal", label: "Journal", icon: NotebookPen },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

const NavItems = ({ pill, stacked }: { pill: string; stacked?: boolean }) => (
  <>
    {LINKS.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          cn(
            "relative flex items-center rounded-full font-semibold transition-colors",
            stacked ? "min-h-14 flex-1 flex-col justify-center gap-0.5 text-[0.8rem]" : "h-11 gap-2 px-4 text-[0.95rem]",
            isActive ? "text-gold-foreground" : "text-muted-foreground hover:text-foreground",
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.span
                layoutId={pill}
                className="absolute inset-0 rounded-full bg-gold"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Icon aria-hidden className="relative h-5 w-5" />
            <span className="relative">{label}</span>
          </>
        )}
      </NavLink>
    ))}
  </>
);

const Palette = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const navigate = useNavigate();
  const { data: visions = [] } = useVisions();
  const go = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <DialogTitle className="sr-only">Search your workbook</DialogTitle>
      <CommandInput placeholder="Find a vision, a goal or a page" />
      <CommandList className="max-h-[min(60dvh,30rem)]">
        <CommandEmpty>Nothing matches that.</CommandEmpty>
        <CommandGroup heading="Go to">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <CommandItem key={to} onSelect={() => go(to)} className="min-h-11 gap-3">
              <Icon aria-hidden /> {label}
            </CommandItem>
          ))}
          <CommandItem onSelect={() => go("/app/onboarding")} className="min-h-11 gap-3">
            <Plus aria-hidden /> New vision
          </CommandItem>
        </CommandGroup>
        {visions.length > 0 && (
          <CommandGroup heading="Your visions">
            {visions.map((vision) => {
              const { icon: Icon, text } = VISION_TYPES[vision.type];
              return (
                <CommandItem
                  key={vision.id}
                  value={`${vision.title} ${vision.id}`}
                  keywords={vision.goals.map((goal) => goal.title)}
                  onSelect={() => go(`/app/visions/${vision.id}`)}
                  className="min-h-11 gap-3"
                >
                  <Icon aria-hidden className={text} /> {vision.title}
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
};

export const AppShell = () => {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearching((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-dvh pb-28 lg:pb-16">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-gold px-5 py-3 font-semibold text-gold-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="page flex h-[4.5rem] items-center justify-between gap-4">
          <Link to="/app/dashboard" aria-label="Magnify, home">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden items-center lg:flex">
            <NavItems pill="nav-top" />
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Search" onClick={() => setSearching(true)}>
              <Search aria-hidden className="!size-5" />
            </Button>
            <Button asChild>
              <Link to="/app/onboarding">
                <Plus aria-hidden /> New vision
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={pathname}
          id="main"
          tabIndex={-1}
          className="page pt-8 outline-none sm:pt-12"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14, transition: { duration: 0.14 } }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <Suspense fallback={<Loading />}>{outlet}</Suspense>
        </motion.main>
      </AnimatePresence>

      <nav
        aria-label="Main"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex rounded-full border border-border bg-card p-1.5 shadow-xl shadow-night/20 lg:hidden"
      >
        <NavItems pill="nav-bottom" stacked />
      </nav>
      <Palette open={searching} onOpenChange={setSearching} />
    </div>
  );
};
