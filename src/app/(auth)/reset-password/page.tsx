"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import AuthShell from "@/components/layouts/AuthShell";
import { GuestOnly } from "@/components/auth/Guards";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { OtpInput } from "@/components/ui/OtpInput";
import { authApi } from "@/lib/api/services";
import { resetSchema } from "@/lib/validations";
import { ROUTES } from "@/constants/routes";

type V = z.infer<typeof resetSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const { register, control, handleSubmit, setValue, getValues, formState: { errors } } = useForm<V>({ resolver: zodResolver(resetSchema), defaultValues: { code: "" } });
  useEffect(() => { setValue("email", new URLSearchParams(window.location.search).get("email") ?? ""); }, [setValue]);

  const reset = useMutation({
    mutationFn: (v: V) => authApi.resetPassword({ email: v.email, code: v.code, newPassword: v.newPassword }),
    onSuccess: () => { toast.success("Password updated. Please sign in."); router.replace(ROUTES.signin); },
    onError: (e) => toast.error(e.message),
  });
  return (
    <GuestOnly>
      <AuthShell title="Set a new password" subtitle="Enter the 6-digit code we emailed you.">
        <form onSubmit={handleSubmit((v) => reset.mutate(v))} className="space-y-4">
          <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
          <div><span className="mb-1.5 block text-sm font-semibold">Verification code</span>
            <Controller control={control} name="code" render={({ field }) => <OtpInput value={field.value} onChange={field.onChange} />} />
            {errors.code && <span className="mt-1 block text-xs text-red-600">{errors.code.message}</span>}</div>
          <Input label="New password" type="password" error={errors.newPassword?.message} {...register("newPassword")} />
          <Input label="Confirm password" type="password" error={errors.confirm?.message} {...register("confirm")} />
          <Button full loading={reset.isPending}>Update password</Button>
          <button type="button" className="w-full text-center text-sm font-semibold text-brand hover:underline" onClick={() => authApi.forgotPassword(getValues("email")).then(() => toast.success("Code resent")).catch((e) => toast.error(e.message))}>Resend code</button>
        </form>
      </AuthShell>
    </GuestOnly>
  );
}
