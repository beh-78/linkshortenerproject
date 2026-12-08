import Link from "next/link";
import { BarChart3Icon, LinkIcon, ShieldCheckIcon, ZapIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    icon: ZapIcon,
    title: "Instant short links",
    description: "Turn any long URL into a short, shareable link in seconds.",
  },
  {
    icon: BarChart3Icon,
    title: "Click analytics",
    description: "See how often your links are used and where traffic comes from.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Secure & reliable",
    description: "Your links are tied to your account and always available.",
  },
];

const steps = [
  { title: "Paste your URL", description: "Drop in any long link you want to share." },
  { title: "Get a short link", description: "We generate a compact link instantly." },
  { title: "Share & track", description: "Send it anywhere and watch the clicks roll in." },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <LinkIcon />
          Link Shortener
        </Link>
        <Button variant="outline" render={<a href="#features" />} nativeButton={false}>
          Features
        </Button>
      </header>
      <Separator />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-6 py-20">
        <section className="flex flex-col items-center gap-6 text-center">
          <Badge variant="secondary">Fast. Simple. Trackable.</Badge>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Shorten links. Share smarter.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Create clean, memorable short links and keep track of every click —
            all in one place.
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
              How it works
            </Button>
          </div>
        </section>

        <section id="features" className="flex flex-col gap-8">
          <h2 className="text-center text-3xl font-semibold tracking-tight">
            Everything you need
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardHeader>
                  <Icon />
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="flex flex-col gap-8">
          <h2 className="text-center text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map(({ title, description }, i) => (
              <Card key={title}>
                <CardHeader>
                  <Badge className="w-fit">{i + 1}</Badge>
                  <CardTitle>{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  {description}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Separator />
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Link Shortener
      </footer>
    </div>
  );
}
