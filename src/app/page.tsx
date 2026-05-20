import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-4">React Next.js TypeScript</h1>
      <p className="text-muted-foreground mb-8 text-center max-w-md">
        A minimal, production-ready starter template. Clone, install, and build.
      </p>
      <Button>Get Started</Button>
    </main>
  );
}