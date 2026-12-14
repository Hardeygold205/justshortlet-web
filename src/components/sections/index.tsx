"use client";

import { useState } from "react";
import * as Icons from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Eyebrow, Heading, Section, Text } from "@/components/ui/Typography";
import { Plus, Minus } from "lucide-react";
import { FAQS, FEATURES, HOST_STEPS, STEPS } from "@/constants/site";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function Features() {
  return (
    <Section id="why" className="bg-sand/60">
      <div className="mb-12 text-center">
        <Eyebrow>Why JustShortlet</Eyebrow>
        <Heading>Book with confidence</Heading>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => {
          const Icon = Icons[f.icon] as Icons.LucideIcon;
          return (
            <Card key={f.title}>
              <span className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <Icon size={22} />
              </span>
              <Heading as="h3">{f.title}</Heading>
              <Text className="mt-2 text-sm">{f.text}</Text>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}

export function HowItWorks() {
  return (
    <Section>
      <div className="mb-12 text-center">
        <Eyebrow>Simple</Eyebrow>
        <Heading>How it works</Heading>
      </div>
      <div className="grid gap-8 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="text-center">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ink font-display text-xl text-white">
              {i + 1}
            </span>
            <Heading as="h3">{s.title}</Heading>
            <Text className="mt-2 text-sm">{s.text}</Text>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function HostHowItWorks() {
  return (
    <Section>
      <div className="mb-12 text-center">
        <Eyebrow>Simple</Eyebrow>
        <Heading>How it works</Heading>
      </div>
      <div className="grid space-y-10 gap-8 md:grid-cols-3">
        {HOST_STEPS.map((s, i) => (
          <div key={s.title} className="text-center">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ink font-display text-xl text-white">
              {i + 1}
            </span>
            <Heading as="h3">{s.title}</Heading>
            <Text className="mt-2 text-sm">{s.text}</Text>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <Section>
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center md:mb-12">
          <Eyebrow>FAQ</Eyebrow>
          <Heading className="mt-2">Questions, answered</Heading>
          <Text className="mx-auto mt-3 max-w-xl text-black/60">
            Everything you need to know about booking verified stays,
            transparent pricing, and hosting with confidence.
          </Text>
        </div>

        <div className="space-y-3.5">
          {FAQS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;

            return (
              <div
                key={item.q}
                className={cn(
                  "rounded-2xl bg-white transition-all duration-200 ring-1",
                  isOpen
                    ? "ring-black/15 shadow-sm"
                    : "ring-black/5 hover:ring-black/10",
                )}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6 cursor-pointer group">
                    <span className="text-base font-semibold leading-snug text-black sm:text-lg group-hover:text-brand">
                      {item.q}
                    </span>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center group-hover:bg-brand group-hover:text-white justify-center rounded-full transition-colors duration-200",
                        isOpen
                          ? "bg-brand text-white"
                          : "bg-sand text-black/70",
                      )}>
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0",
                  )}>
                  <div className="overflow-hidden">
                    <div className="border-t border-black/5 px-5 pb-6 pt-4 sm:px-6">
                      <Text className="max-w-none text-sm leading-relaxed text-black/70 sm:text-base">
                        {item.a}
                      </Text>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

export function HostCta() {
  const { user } = useAuth();
  return (
    <Section id="host">
      <div className="flex flex-col items-start justify-between gap-6 rounded-4xl bg-ink p-10 text-white md:flex-row md:items-center md:p-14">
        <div className="max-w-xl">
          <Heading className="text-white">Own an apartment in Abuja?</Heading>
          <p className="mt-3 text-white/70">
            List it on JustShortlet, reach verified guests and get paid
            securely.
          </p>
        </div>
        <Button
          href={user?.role === "HOST" ? ROUTES.hostListings : ROUTES.becomeHost}
          variant="outline"
          size="lg">
          {user?.role === "HOST" ? "Go to my listings" : "Become a host"}
        </Button>
      </div>
    </Section>
  );
}
