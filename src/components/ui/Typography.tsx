import { createElement } from "react";
import { cn } from "@/lib/utils";

const heading = {
  display:
    "font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl",
  h1: "font-display text-3xl font-semibold tracking-tight md:text-5xl",
  h2: "font-display text-2xl font-semibold tracking-tight md:text-4xl",
  h3: "text-lg font-bold tracking-tight",
};

export function Heading({
  as = "h2",
  variant,
  className,
  children,
}: {
  as?: "h1" | "h2" | "h3";
  variant?: keyof typeof heading;
  className?: string;
  children: React.ReactNode;
}) {
  return createElement(
    as,
    { className: cn(heading[variant ?? as], className) },
    children,
  );
}

export const Text = ({
  muted = true,
  className,
  ...p
}: React.HTMLAttributes<HTMLParagraphElement> & { muted?: boolean }) => (
  <p
    className={cn("leading-relaxed", muted && "text-black/60", className)}
    {...p}
  />
);

export const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-brand">
    {children}
  </p>
);

export const Container = ({
  className,
  ...p
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mx-auto max-w-6xl px-5", className)} {...p} />
);

export const Section = ({
  className,
  children,
  id,
}: {
  className?: string;
  children: React.ReactNode;
  id?: string;
}) => (
  <section id={id} className={cn("py-20", className)}>
    <Container>{children}</Container>
  </section>
);
