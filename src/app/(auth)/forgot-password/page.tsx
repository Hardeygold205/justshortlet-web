"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import AuthShell from "@/components/layouts/AuthShell";
import { GuestOnly } from "@/components/auth/Guards";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/lib/api/services";
import { forgotSchema } from "@/lib/validations";
import { ROUTES } from "@/constants/routes";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({ resolver: zodResolver(forgotSchema) });
  const send = useMutation({
    mutationFn: ({ email }: { email: string }) =>
      authApi.forgotPassword(email).then(() => email),
    onSuccess: (email) => {
      toast.success("If that email exists, a code is on its way.");
      router.push(`${ROUTES.resetPassword}?email=${encodeURIComponent(email)}`);
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <GuestOnly>
      <AuthShell
        title="Forgot your password?"
        subtitle="Enter your email and we’ll send you a 6-digit code.">
        <form
          onSubmit={handleSubmit((v) => send.mutate(v))}
          className="space-y-4">
          <Input
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Button full loading={send.isPending}>
            Send reset code
          </Button>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link
            href={ROUTES.signin}
            className="font-semibold text-brand hover:underline">
            Back to sign in
          </Link>
        </p>
      </AuthShell>
    </GuestOnly>
  );
}
