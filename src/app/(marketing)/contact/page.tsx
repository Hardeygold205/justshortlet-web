"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/ui/Typography";
import { SITE } from "@/constants/site";
import { contactApi } from "@/lib/api/services";
import { contactSchema, type ContactInput } from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { fullName } from "@/lib/utils";

export default function ContactPage() {
  const { user } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  // Signed-in users don't need to retype who they are.
  useEffect(() => {
    if (!user) return;
    if (!getValues("name")) setValue("name", fullName(user.profile, ""));
    if (!getValues("email") && user.email) setValue("email", user.email);
  }, [user, getValues, setValue]);

  const send = useMutation({
    mutationFn: contactApi.send,
    onSuccess: () => {
      toast.success("Thanks! We’ll get back to you soon.");
      reset({
        name: getValues("name"),
        email: getValues("email"),
        message: "",
        website: "",
      });
    },
    onError: (e) => toast.error(e.message),
  });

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
              onSubmit={handleSubmit((v) => send.mutate(v))}
              noValidate>
              <Input
                label="Name"
                autoComplete="name"
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <Textarea
                label="Message"
                rows={5}
                error={errors.message?.message}
                {...register("message")}
              />
              {/* Honeypot: hidden from people, bots fill it in and get silently dropped. */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                className="absolute left-[-9999px] h-0 w-0 opacity-0"
                {...register("website")}
              />
              <Button type="submit" loading={send.isPending}>
                Send message
              </Button>
            </form>
          </Card>
        </div>
      </Section>
    </>
  );
}
