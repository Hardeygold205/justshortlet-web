"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Role } from "@/types/api";

const Loading = () => (
  <div className="mx-auto max-w-3xl space-y-4 px-5 py-16">
    <Skeleton className="h-10 w-1/2" />
    <Skeleton className="h-64" />
  </div>
);

export function RequireAuth({
  role,
  children,
}: {
  role?: Role;
  children: React.ReactNode;
}) {
  const { status, user } = useAuth();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (status === "guest")
      router.replace(`${ROUTES.signin}?next=${encodeURIComponent(path)}`);
  }, [status, router, path]);
  if (status !== "authenticated") return <Loading />;
  if (role && user?.role !== role)
    return (
      <div className="px-5 py-24 text-center text-black/60">
        This page is only for {role.toLowerCase()}s.
      </div>
    );
  return <>{children}</>;
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "authenticated")
      router.replace(
        new URLSearchParams(window.location.search).get("next") ?? ROUTES.home,
      );
  }, [status, router]);
  if (status !== "guest") return <Loading />;
  return <>{children}</>;
}
