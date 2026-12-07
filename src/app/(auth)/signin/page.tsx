"use client";
import Link from "next/link";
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
import { loginSchema, type LoginInput } from "@/lib/validations";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";

export default function SignInPage() {
  const router = useRouter();
  const { startSession } = useAuth();
  const next = () =>
    new URLSearchParams(window.location.search).get("next") || ROUTES.home;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });
  const login = useMutation({
    mutationFn: (v: LoginInput) =>
      authApi
        .login({ email: v.email, password: v.password })
        .then((r) => ({ r, remember: v.remember })),
    onSuccess: ({ r, remember }) => {
      startSession(r, remember);
      router.replace(next());
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <GuestOnly>
      <AuthShell
        title="Welcome back"
        subtitle="Sign in to manage your bookings and stays.">
        <form
          onSubmit={handleSubmit((v) => login.mutate(v))}
          className="space-y-4">
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-brand"
                {...register("remember")}
              />
              Remember me
            </label>
            <Link
              href={ROUTES.forgotPassword}
              className="font-semibold text-brand hover:underline">
              Forgot password?
            </Link>
          </div>
          <Button full loading={login.isPending}>
            Sign in
          </Button>
        </form>
        <div className="mt-6 space-y-5 max-w-100 mx-auto">
          <SocialButtons onDone={() => router.replace(next())} />
          <Button href={ROUTES.otp} variant="outline" full>
            Sign in with a one-time code
          </Button>
          <p className="text-center text-sm text-black/60">
            New here?{" "}
            <Link
              href={ROUTES.signup}
              className="font-semibold text-brand hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </AuthShell>
    </GuestOnly>
  );
}
