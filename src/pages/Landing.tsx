import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Logo, CrownMark } from "@/components/app/Logo";
import { TryADay } from "@/components/landing/TryADay";
import { VisionStack } from "@/components/landing/VisionStack";
import { Magnetic, Reveal, RisingText } from "@/components/motion";
import { CrownField } from "@/components/motion/CrownField";
import { useAuth } from "@/hooks/useAuth";

const VERSE = "Write the vision, and make it plain upon tables, that he may run that readeth it.".split(" ");

const STEPS = [
  { title: "Write it", text: "Name a vision for your giving, your life or your money, and add up to five goals to start." },
  { title: "Walk it", text: "Tick off what you did each day or each week. Add a note when there is something to remember." },
  { title: "Look back", text: "See your progress, your streak and half a year of faithful days, with your journal beside them." },
];

const QUESTIONS = [
  { q: "Is it free?", a: "Yes. Create an account and use everything on this page at no cost." },
  {
    q: "Can I use it on my phone?",
    a: "Yes. Open Magnify in your phone's browser and choose “Add to Home Screen”. It then opens like any other app.",
  },
  {
    q: "What if I miss a day?",
    a: "Nothing is lost. You can go back and fill in any of the last seven days, or skip a goal and carry on.",
  },
  {
    q: "Do I have to track every day?",
    a: "No. Each vision can be daily or weekly. A weekly goal needs just one tick in the week.",
  },
];

const VerseWord = ({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) => {
  const opacity = useTransform(progress, range, [0.28, 1]);
  const y = useTransform(progress, range, [14, 0]);
  return (
    <motion.span style={{ opacity, y }} className="inline-block whitespace-pre">
      {word}{" "}
    </motion.span>
  );
};

/** The verse comes to light word by word as it crosses the screen. */
const Verse = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.75"] });
  return (
    <section ref={ref} className="bg-gold py-24 text-gold-foreground sm:py-36">
      <blockquote className="page max-w-7xl">
        <p className="font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
          {VERSE.map((word, i) => (
            <VerseWord key={i} word={word} progress={scrollYProgress} range={[i / VERSE.length, (i + 1) / VERSE.length]} />
          ))}
        </p>
        <footer className="mt-8 text-xl font-semibold">Habakkuk 2:2</footer>
      </blockquote>
    </section>
  );
};

/** A gold path that draws itself through the three steps. */
const HowItWorks = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.65"] });
  const length = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <section id="how" className="page max-w-7xl py-24 sm:py-36">
      <Reveal>
        <h2 className="max-w-3xl text-4xl sm:text-6xl">Three small moves, repeated faithfully</h2>
      </Reveal>
      <div ref={ref} className="relative mt-16 grid gap-14 pl-16 lg:grid-cols-3 lg:gap-10 lg:pl-0 lg:pt-24">
        <svg aria-hidden viewBox="0 0 1200 80" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-20 w-full lg:block">
          <motion.path d="M6 60C160-20 260 90 420 40S700-10 820 44s240 30 374-34" fill="none" stroke="hsl(var(--gold))" strokeWidth="9" style={{ pathLength: length }} />
        </svg>
        <span aria-hidden className="absolute bottom-0 left-4 top-0 w-2 overflow-hidden rounded-full bg-muted lg:hidden">
          <motion.span className="block h-full w-full origin-top rounded-full bg-gold" style={{ scaleY: length }} />
        </span>
        {STEPS.map((step, i) => (
          <Reveal key={step.title} delay={i * 0.12}>
            <h3 className="text-3xl sm:text-4xl">{step.title}</h3>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-muted-foreground">{step.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

const Landing = () => {
  const { session } = useAuth();
  const start = session ? { to: "/app/dashboard", label: "Open my workbook" } : { to: "/signup", label: "Start free" };
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const textY = useTransform(heroScroll, [0, 1], [0, 160]);
  const { scrollYProgress: pageScroll } = useScroll();
  const bar = useSpring(pageScroll, { stiffness: 200, damping: 40 });

  return (
    <div className="bg-background">
      <motion.div aria-hidden style={{ scaleX: bar }} className="fixed inset-x-0 top-0 z-50 h-1.5 origin-left bg-gold" />

      <section ref={hero} className="relative flex min-h-[max(100svh,44rem)] flex-col overflow-hidden bg-night text-white">
        <CrownField className="absolute inset-0 h-full w-full" />
        <header className="page relative z-10 flex max-w-7xl items-center justify-between gap-4 pt-6">
          <Link to="/" aria-label="Magnify, home">
            <Logo />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
            <a href="#visions" className="hidden min-h-11 items-center px-3 font-semibold text-white/85 hover:text-gold md:flex">
              Visions
            </a>
            <a href="#how" className="hidden min-h-11 items-center px-3 font-semibold text-white/85 hover:text-gold md:flex">
              How it works
            </a>
            <a href="#questions" className="hidden min-h-11 items-center px-3 font-semibold text-white/85 hover:text-gold md:flex">
              Questions
            </a>
            <Button asChild variant="outline" className="border-white/40 text-white hover:bg-white/15">
              <Link to={session ? start.to : "/login"}>{session ? "My workbook" : "Sign in"}</Link>
            </Button>
          </nav>
        </header>
        <motion.div
          style={{ y: textY }}
          className="page relative z-10 flex max-w-7xl flex-1 flex-col justify-end pb-12 lg:justify-center lg:pb-16"
        >
          <h1 className="max-w-[5.5em] text-[clamp(2.9rem,6.5vw,6.1rem)] font-extrabold leading-[0.98] sm:max-w-none lg:max-w-[6.8em]">
            <RisingText text="Magnify your vision" delay={0.15} />
          </h1>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.7 }}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/85 sm:text-xl">
              A workbook for Christian stewards. Track your giving, your growth and your money in one place, with purpose.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button asChild size="lg" variant="gold">
                  <Link to={start.to}>
                    {start.label} <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </Magnetic>
              <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/15">
                <a href="#try">Try it first</a>
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <Verse />

      <section id="visions" className="pb-10 pt-24 sm:pt-36">
        <div className="page max-w-7xl">
          <Reveal>
            <h2 className="max-w-4xl text-4xl sm:text-6xl">Three visions, one purpose</h2>
          </Reveal>
        </div>
        <div className="mt-12 lg:mt-0">
          <VisionStack />
        </div>
      </section>

      <HowItWorks />

      <section id="try" className="bg-night py-24 text-white sm:py-36">
        <div className="page">
          <Reveal>
            <h2 className="text-4xl sm:text-6xl">Try a day</h2>
            <p className="mb-10 mt-4 max-w-lg text-xl text-white/80">
              These are sample goals. Tick them all off and see what happens.
            </p>
          </Reveal>
          <Reveal>
            <TryADay />
          </Reveal>
        </div>
      </section>

      <section id="questions" className="page grid max-w-7xl gap-10 py-24 sm:py-36 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <h2 className="text-4xl sm:text-6xl">Questions</h2>
        </Reveal>
        <Reveal>
          <Accordion type="single" collapsible>
            {QUESTIONS.map(({ q, a }) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="gap-4 py-6 text-left font-sans text-xl font-semibold tracking-normal">{q}</AccordionTrigger>
                <AccordionContent className="max-w-xl pb-6 text-lg leading-relaxed text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </section>

      <section className="overflow-hidden bg-gold text-gold-foreground">
        <div className="page grid max-w-7xl items-center gap-10 py-20 sm:py-28 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <h2 className="text-5xl sm:text-7xl">Every faithful step matters</h2>
            <Magnetic className="mt-9">
              <Button asChild size="lg" className="bg-night text-white hover:bg-night-soft">
                <Link to={start.to}>
                  {session ? start.label : "Create your free account"} <ArrowRight aria-hidden />
                </Link>
              </Button>
            </Magnetic>
          </Reveal>
          <motion.svg
            viewBox="0 0 48 40"
            aria-hidden
            className="mx-auto w-64 lg:w-full"
            initial={{ y: -140, rotate: -24 }}
            whileInView={{ y: 0, rotate: 8 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ type: "spring", stiffness: 110, damping: 8 }}
          >
            <path d="M2 8c4 8 9 13 13 15C19 18 22 10 24 1c2 9 5 17 9 22 4-2 9-7 13-15l-6 23c-9 3-23 3-32 0z" fill="#5b1a9c" />
            <path d="M24 1c2 9 5 17 9 22 4-2 9-7 13-15l-6 23c-4.500 1.500-10 2-16 2z" fill="#3a0f68" />
            <path d="M8.500 33c9 3 22 3 31 0l-1 4c-8 3-21 3-29 0z" fill="#5b1a9c" />
          </motion.svg>
        </div>
      </section>

      <footer className="bg-night text-white">
        <div className="page flex max-w-7xl flex-wrap items-center justify-between gap-x-10 gap-y-6 py-10">
          <span className="flex items-center gap-3 font-semibold">
            <CrownMark /> © {new Date().getFullYear()} Magnify
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 font-semibold text-white/80">
            {[
              ["#visions", "Visions"],
              ["#how", "How it works"],
              ["#questions", "Questions"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="flex min-h-11 items-center hover:text-gold">
                {label}
              </a>
            ))}
            <Link to={session ? start.to : "/login"} className="flex min-h-11 items-center hover:text-gold">
              {session ? "My workbook" : "Sign in"}
            </Link>
          </nav>
          <p className="w-full text-sm text-white/65">Scripture is from the King James Version.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
