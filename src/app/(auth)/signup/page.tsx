"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import AuthShell from "@/components/layouts/AuthShell";
import { GuestOnly } from "@/components/auth/Guards";
import { SocialButtons } from "@/components/auth/SocialButtons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { authApi } from "@/lib/api/services";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export default function SignUpPage() {
  const router = useRouter();
  const { startSession } = useAuth();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "GUEST" },
  });
  const role = watch("role");
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("role") === "HOST")
      setValue("role", "HOST");
  }, [setValue]);

  const signup = useMutation({
    mutationFn: authApi.register,
    onSuccess: (r) => {
      startSession(r, true);
      toast.success("Account created");
      router.replace(
        r.user.role === "HOST" ? ROUTES.hostListings : ROUTES.home,
      );
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <GuestOnly>
      <AuthShell
        title="Create your account"
        subtitle="Book verified stays, or list your own apartment.">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-sand p-1 text-sm font-semibold">
          {(["GUEST", "HOST"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setValue("role", r)}
              className={cn(
                "rounded-lg py-2.5 transition",
                role === r ? "bg-white shadow-sm" : "text-black/55",
              )}>
              {r === "GUEST" ? "I want to book" : "I want to host"}
            </button>
          ))}
        </div>
        <form
          onSubmit={handleSubmit((v) => signup.mutate(v))}
          className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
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
          </div>
          <Input
            label="Username"
            error={errors.username?.message}
            {...register("username")}
          />
          <Input
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            hint="8+ characters with uppercase, lowercase and a number."
            error={errors.password?.message}
            {...register("password")}
          />
          <Button full loading={signup.isPending}>
            Create account
          </Button>
        </form>
        <div className="mt-6 space-y-5 max-w-100 mx-auto">
          <SocialButtons onDone={() => router.replace(ROUTES.home)} />
          <Button href={ROUTES.otp} variant="outline" full>
            Sign in with a one-time code
          </Button>
          <p className="text-center text-sm text-black/60">
            Already have an account?{" "}
            <Link
              href={ROUTES.signin}
              className="font-semibold text-brand hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </AuthShell>
    </GuestOnly>
  );
}
