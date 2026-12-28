import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export const LoadError = ({ onRetry }: { onRetry: () => void }) => (
  <div role="alert" className="panel mx-auto mt-10 max-w-lg p-8 text-center sm:p-10">
    <CloudOff aria-hidden className="mx-auto h-10 w-10 text-muted-foreground" />
    <h1 className="mt-4 text-2xl">We can't reach your workbook</h1>
    <p className="mt-2 text-muted-foreground">
      Check your connection and try again. What you saved before is not affected.
    </p>
    <Button className="mt-6" onClick={onRetry}>
      Try again
    </Button>
  </div>
);
