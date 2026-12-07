import Link from "next/link";
import { BarChart3Icon, LinkIcon, ShieldCheckIcon, ZapIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ZapIcon,
    title: "Instant short links",
    description:
      "Paste a long URL and get a clean, shareable link in a single step.",
  },
  {
    icon: BarChart3Icon,
    title: "Track every click",
    description:
      "See how your links perform so you know what resonates with your audience.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Secure by default",
    description:
      "Your links are tied to your account, and only you can manage them.",
  },
];

const steps = [
  { title: "Paste your URL", description: "Drop in any long link." },
  { title: "Get a short link", description: "We generate a compact URL." },
  { title: "Share it anywhere", description: "Send it and watch the clicks." },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <LinkIcon />
          Link Shortener
        </Link>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" render={<a href="#features" />} nativeButton={false}>
            Features
          </Button>
          <Button variant="ghost" render={<a href="#how-it-works" />} nativeButton={false}>
            How it works
          </Button>
        </nav>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-24 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Short links, big impact.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Turn long, messy URLs into clean links you can share anywhere —
            and see how they perform.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" render={<Link href="/dashboard" />} nativeButton={false}>
              Get started
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<a href="#how-it-works" />}
              nativeButton={false}
            >
              Learn more
            </Button>
          </div>
        </section>

        <section id="features" className="mx-auto w-full max-w-5xl px-6 py-16">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">
            Everything you need
          </h2>
          <ul className="grid gap-6 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="flex flex-col gap-3 rounded-xl bg-card p-6 text-card-foreground ring-1 ring-foreground/10"
              >
                <Icon />
                <h3 className="font-medium">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" className="mx-auto w-full max-w-5xl px-6 py-16">
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {steps.map(({ title, description }, i) => (
              <li key={title} className="flex flex-col items-center gap-2 text-center">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="font-medium">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-6 py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Ready to shorten your first link?
          </h2>
          <Button size="lg" render={<Link href="/dashboard" />} nativeButton={false}>
            Get started free
          </Button>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Link Shortener
      </footer>
    </div>
  );
}
