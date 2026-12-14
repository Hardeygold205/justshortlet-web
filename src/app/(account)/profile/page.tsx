"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BadgeCheck, Camera } from "lucide-react";
import { PageHeader } from "@/components/layouts/PageHeader";
import { RequireAuth } from "@/components/auth/Guards";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { OtpInput } from "@/components/ui/OtpInput";
import { Container, Heading, Text } from "@/components/ui/Typography";
import { usersApi } from "@/lib/api/services";
import {
  changePasswordSchema,
  profileSchema,
  type ProfileInput,
} from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import { fullName } from "@/lib/utils";

const onErr = (e: Error) => toast.error(e.message);

function PersonalInfo() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema) });
  useEffect(() => {
    const p = user?.profile;
    if (p)
      reset({
        firstName: p.firstName ?? "",
        lastName: p.lastName ?? "",
        username: p.username ?? "",
        dob: p.dob?.slice(0, 10) ?? "",
        bio: p.bio ?? "",
      });
  }, [user, reset]);
  const save = useMutation({
    mutationFn: (v: ProfileInput) =>
      usersApi.update({
        ...v,
        dob: v.dob || undefined,
        bio: v.bio || undefined,
      }),
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: onErr,
  });
  const avatar = useMutation({
    mutationFn: (f: File) => usersApi.uploadMedia("avatar", f),
    onSuccess: () => {
      toast.success("Photo updated");
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: onErr,
  });
  return (
    <Card>
      <div className="mb-6 flex items-center gap-4">
        <div className="relative">
          <Avatar
            size={72}
            src={user?.profile?.avatarUrl}
            name={fullName(user?.profile, user?.email ?? "")}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 rounded-full bg-ink p-1.5 text-white"
            aria-label="Change photo">
            <Camera size={14} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) =>
              e.target.files?.[0] && avatar.mutate(e.target.files[0])
            }
          />
        </div>
        <div>
          <Heading as="h3">{fullName(user?.profile, "Your profile")}</Heading>
          <div className="mt-1 flex gap-2">
            <Badge tone="green">{user?.role}</Badge>
            <Text className="text-sm">{user?.email}</Text>
          </div>
        </div>
      </div>
      <form
        onSubmit={handleSubmit((v) => save.mutate(v))}
        className="grid gap-4 sm:grid-cols-2">
        <Input
          label="First name"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <Input
          label="Last name"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
        <Input
          label="Username"
          error={errors.username?.message}
          {...register("username")}
        />
        <Input label="Date of birth" type="date" {...register("dob")} />
        <div className="sm:col-span-2">
          <Input label="Bio" error={errors.bio?.message} {...register("bio")} />
        </div>
        <div className="sm:col-span-2">
          <Button loading={save.isPending} disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  );
}

function VerifyRow({
  label,
  verified,
  type,
}: {
  label: string;
  verified: boolean;
  type: "email" | "phone";
}) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [value, setValue] = useState(
    (type === "email" ? user?.email : user?.phone) ?? "",
  );
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const send = useMutation({
    mutationFn: () =>
      type === "email"
        ? usersApi.requestVerifyEmail(value)
        : usersApi.requestVerifyPhone(value),
    onSuccess: () => {
      setSent(true);
      toast.success("Code sent");
    },
    onError: onErr,
  });
  const verify = useMutation({
    mutationFn: () =>
      type === "email"
        ? usersApi.verifyEmail({ email: value, code })
        : usersApi.verifyPhone({ phone: value, code }),
    onSuccess: () => {
      toast.success(`${label} verified`);
      setSent(false);
      qc.invalidateQueries({ queryKey: ["me"] });
    },
    onError: onErr,
  });
  return (
    <div className="space-y-3 border-b border-black/5 py-4 last:border-0">
      <div className="flex items-center justify-between">
        <span className="font-semibold">{label}</span>
        {verified ? (
          <Badge tone="green">
            <BadgeCheck size={13} className="mr-1" />
            Verified
          </Badge>
        ) : (
          <Badge tone="amber">Not verified</Badge>
        )}
      </div>
      {!verified && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={type === "email" ? "you@email.com" : "08123456789"}
            />
          </div>
          <Button
            size="sm"
            variant="outline"
            loading={send.isPending}
            onClick={() => send.mutate()}>
            {sent ? "Resend" : "Send code"}
          </Button>
        </div>
      )}
      {sent && (
        <div className="space-y-3">
          <OtpInput value={code} onChange={setCode} />
          <Button
            size="sm"
            disabled={code.length !== 6}
            loading={verify.isPending}
            onClick={() => verify.mutate()}>
            Verify
          </Button>
        </div>
      )}
    </div>
  );
}

function Security() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Parameters<typeof usersApi.changePassword>[0]>({
    resolver: zodResolver(changePasswordSchema),
  });
  const change = useMutation({
    mutationFn: usersApi.changePassword,
    onSuccess: () => {
      toast.success("Password changed");
      reset();
    },
    onError: onErr,
  });
  return (
    <form
      onSubmit={handleSubmit((v) => change.mutate(v))}
      className="grid gap-4 sm:grid-cols-2">
      <Input
        label="Current password"
        type="password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />
      <Input
        label="New password"
        type="password"
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <div className="sm:col-span-2">
        <Button loading={change.isPending}>Update password</Button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const del = useMutation({
    mutationFn: usersApi.deleteAccount,
    onSuccess: () => {
      toast.success("Account deleted");
      logout();
    },
    onError: onErr,
  });
  return (
    <RequireAuth>
      <PageHeader eyebrow="Account" title="Your profile" />
      <Container className="max-w-3xl space-y-6 py-10">
        <PersonalInfo />
        <Card>
          <Heading as="h3" className="mb-2">
            Verification
          </Heading>
          <VerifyRow
            label="Email"
            type="email"
            verified={!!user?.emailVerified}
          />
          <VerifyRow
            label="Phone"
            type="phone"
            verified={!!user?.phoneVerified}
          />
        </Card>
        {user?.provider === "local" && (
          <Card>
            <Heading as="h3" className="mb-4">
              Security
            </Heading>
            <Security />
          </Card>
        )}
        <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Heading as="h3">
              {user?.role === "HOST" ? "You’re a host" : "Want to host?"}
            </Heading>
            <Text className="text-sm">
              {user?.role === "HOST"
                ? "Manage your listings and booking requests."
                : "Upgrade in one click and start listing your apartment."}
            </Text>
          </div>
          <Button
            href={
              user?.role === "HOST" ? ROUTES.hostListings : ROUTES.becomeHost
            }>
            {user?.role === "HOST" ? "My listings" : "Become a host"}
          </Button>
        </Card>
        <Card className="border border-red-200">
          <Heading as="h3" className="text-red-700">
            Danger zone
          </Heading>
          <Text className="mb-4 text-sm">
            Deleting your account is permanent.
          </Text>
          <Button
            variant="danger"
            size="sm"
            loading={del.isPending}
            onClick={() =>
              window.confirm("Delete your account permanently?") && del.mutate()
            }>
            Delete account
          </Button>
        </Card>
      </Container>
    </RequireAuth>
  );
}
