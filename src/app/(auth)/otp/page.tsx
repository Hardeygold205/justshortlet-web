"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import AuthShell from "@/components/layouts/AuthShell";
import { GuestOnly } from "@/components/auth/Guards";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { OtpInput } from "@/components/ui/OtpInput";
import { authApi } from "@/lib/api/services";
import { emailOtpSchema, phoneOtpSchema } from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

type Channel = "email" | "phone";

export default function OtpPage() {
  const router = useRouter();
  const { startSession } = useAuth();
  const [channel, setChannel] = useState<Channel>("email");
  const [target, setTarget] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const request = useMutation({
    mutationFn: () => {
      const parsed = (
        channel === "email" ? emailOtpSchema : phoneOtpSchema
      ).safeParse({ [channel]: target });
      if (!parsed.success) throw new Error(parsed.error.issues[0].message);
      return channel === "email"
        ? authApi.requestEmailOtp(target)
        : authApi.requestPhoneOtp(target);
    },
    onSuccess: () => {
      setSent(true);
      setError("");
      toast.success("Code sent");
    },
    onError: (e) => setError(e.message),
  });
  const verify = useMutation({
    mutationFn: () =>
      channel === "email"
        ? authApi.verifyEmailOtp({ email: target, code })
        : authApi.verifyPhoneOtp({ phone: target, code }),
    onSuccess: (r) => {
      startSession(r, true);
      toast.success(r.isNewUser ? "Welcome to JustShortlet!" : "Welcome back!");
      router.replace(ROUTES.home);
    },
    onError: (e) => setError(e.message),
  });

  return (
    <GuestOnly>
      <AuthShell
        title="One-time code"
        subtitle="No password needed. We’ll send a 6-digit code.">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-sand p-1 text-sm font-semibold">
          {(["email", "phone"] as const).map((c) => (
            <button
              key={c}
              type="button"
              disabled={sent}
              onClick={() => {
                setChannel(c);
                setTarget("");
                setError("");
              }}
              className={cn(
                "rounded-lg py-2.5",
                channel === c ? "bg-white shadow-sm" : "text-black/55",
              )}>
              {c === "email" ? "Email" : "Phone"}
            </button>
          ))}
        </div>
        <div className="space-y-4">
          <Input
            label={channel === "email" ? "Email" : "Phone number"}
            type={channel === "email" ? "email" : "tel"}
            disabled={sent}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder={channel === "phone" ? "08123456789" : ""}
          />
          {sent && (
            <div>
              <span className="mb-1.5 block text-sm font-semibold">
                Enter code
              </span>
              <OtpInput value={code} onChange={setCode} />
            </div>
          )}
          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {!sent ? (
            <Button
              full
              loading={request.isPending}
              onClick={() => request.mutate()}>
              Send code
            </Button>
          ) : (
            <>
              <Button
                full
                loading={verify.isPending}
                disabled={code.length !== 6}
                onClick={() => verify.mutate()}>
                Verify & continue
              </Button>
              <button
                className="w-full text-center text-sm font-semibold text-brand hover:underline"
                onClick={() => request.mutate()}>
                Resend code
              </button>
            </>
          )}
        </div>
        <p className="mt-6 text-center text-sm">
          <Link
            href={ROUTES.signin}
            className="font-semibold text-brand hover:underline">
            Use password instead
          </Link>
        </p>
      </AuthShell>
    </GuestOnly>
  );
}
