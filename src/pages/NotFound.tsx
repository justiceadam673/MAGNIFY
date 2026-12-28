import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CrownField } from "@/components/motion/CrownField";

const NotFound = () => (
  <main className="relative flex min-h-dvh overflow-hidden bg-night text-white">
    <CrownField className="absolute inset-0 h-full w-full" />
    <div className="page relative flex flex-col justify-end pb-16 lg:justify-center lg:pb-0">
      <h1 className="text-5xl lg:text-7xl">Page not found</h1>
      <p className="mt-4 max-w-sm text-lg text-white/75">We looked closely, but nothing lives at this address.</p>
      <Button asChild size="lg" variant="gold" className="mt-8 self-start">
        <Link to="/">Back to the start</Link>
      </Button>
    </div>
  </main>
);

export default NotFound;
