import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Logo } from "@/components/app/Logo";
import { CrownField } from "@/components/motion/CrownField";

/** The living crown on one side, a form on the other. */
export const AuthFrame = ({ title, hint, children }: { title: string; hint: string; children: ReactNode }) => (
  <div className="grid min-h-dvh bg-night lg:grid-cols-[1.1fr_1fr]">
    <aside className="relative hidden overflow-hidden text-white lg:block">
      <CrownField centered className="absolute inset-0 h-full w-full" />
      <Link to="/" className="absolute left-10 top-9">
        <Logo />
      </Link>
      <p className="absolute bottom-10 left-10 max-w-md text-xl text-white/85">
        O magnify the LORD with me, and let us exalt his name together.{" "}
        <span className="whitespace-nowrap font-semibold text-gold">Psalm 34:3</span>
      </p>
    </aside>
    <main className="flex flex-col bg-background px-5 py-8 sm:px-12 lg:rounded-l-[2.5rem]">
      <Link to="/" className="self-start lg:hidden">
        <Logo />
      </Link>
      <motion.div
        key={title}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        className="m-auto w-full max-w-md py-10"
      >
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <p className="mb-8 mt-3 text-lg text-muted-foreground">{hint}</p>
        {children}
      </motion.div>
    </main>
  </div>
);
