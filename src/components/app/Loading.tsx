import { Crown } from "lucide-react";

export const Loading = () => (
  <div role="status" className="grid min-h-[70vh] place-items-center">
    <Crown aria-hidden className="h-10 w-10 animate-pulse text-primary" />
    <span className="sr-only">Loading</span>
  </div>
);
