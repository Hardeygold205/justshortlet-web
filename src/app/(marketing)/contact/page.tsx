"use client";
import { toast } from "sonner";
import { Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Section } from "@/components/ui/Typography";
import { SITE } from "@/constants/site";

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="We’re here to help"
        text="Questions about a stay or hosting? Send us a message."
      />
      <Section>
        <div className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            <a
              href={`mailto:${SITE.email}`}
              className="flex items-center gap-3 font-semibold">
              <Mail className="text-brand" />
              {SITE.email}
            </a>
            <a
              href={`tel:${SITE.phone}`}
              className="flex items-center gap-3 font-semibold">
              <Phone className="text-brand" />
              {SITE.phone}
            </a>
          </div>
          <Card>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Thanks! We’ll get back to you soon.");
                e.currentTarget.reset();
              }}>
              <Input label="Name" required />
              <Input label="Email" type="email" required />
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">
                  Message
                </span>
                <textarea
                  required
                  rows={5}
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </label>
              <Button>Send message</Button>
            </form>
          </Card>
        </div>
      </Section>
    </>
  );
}
