import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

export const Toaster = () => {
  const { theme = "system" } = useTheme();
  return (
    <Sonner
      theme={theme as "light" | "dark" | "system"}
      position="top-center"
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border-border !bg-popover !font-sans !text-popover-foreground",
          description: "!text-muted-foreground",
        },
      }}
    />
  );
};
