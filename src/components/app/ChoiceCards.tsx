import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export type Choice<T extends string> = { value: T; label: string; hint: string; icon?: LucideIcon; tone?: string };

/** Radio buttons drawn as large cards. */
export const ChoiceCards = <T extends string>({
  name,
  label,
  value,
  onChange,
  choices,
  className,
}: {
  name: string;
  label: string;
  value: T;
  onChange: (value: T) => void;
  choices: Choice<T>[];
  className?: string;
}) => (
  <RadioGroup aria-label={label} value={value} onValueChange={(next) => onChange(next as T)} className={cn("gap-3", className)}>
    {choices.map((choice) => (
      <motion.label
        key={choice.value}
        htmlFor={`${name}-${choice.value}`}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition-colors",
          value === choice.value ? "border-primary bg-accent" : "border-border hover:border-input",
        )}
      >
        {choice.icon && (
          <motion.span
            animate={{ rotate: value === choice.value ? [0, -10, 8, 0] : 0 }}
            className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full text-on-vision", choice.tone)}
          >
            <choice.icon aria-hidden className="h-6 w-6" />
          </motion.span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold">{choice.label}</span>
          <span className="block text-muted-foreground">{choice.hint}</span>
        </span>
        <RadioGroupItem id={`${name}-${choice.value}`} value={choice.value} className="h-5 w-5" />
      </motion.label>
    ))}
  </RadioGroup>
);
