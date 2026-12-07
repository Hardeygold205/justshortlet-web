"use client";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/layouts/PageHeader";
import { Features, HowItWorks } from "@/components/sections";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Typography";
import { usersApi } from "@/lib/api/services";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";

export default function BecomeHostPage() {
  const { user, status, startSession } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const upgrade = useMutation({
    mutationFn: usersApi.upgradeToHost,
    onSuccess: (r) => {
      if (r.accessToken && r.refreshToken)
        startSession({
          accessToken: r.accessToken,
          refreshToken: r.refreshToken,
        }); // role is in the JWT: swap tokens
      qc.invalidateQueries({ queryKey: ["me"] });
      toast.success("You’re now a host!");
      router.push(ROUTES.hostListings);
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <>
      <PageHeader
        eyebrow="Hosting"
        title="Turn your apartment into income"
        text="List your place, reach verified guests and manage bookings in one dashboard."
      />
      <Container className="py-12">
        {status === "guest" ? (
          <Button size="lg" href={`${ROUTES.signup}?role=HOST`}>
            Create a host account
          </Button>
        ) : user?.role === "HOST" ? (
          <Button size="lg" href={ROUTES.hostListings}>
            Go to my listings
          </Button>
        ) : (
          <Button
            size="lg"
            loading={upgrade.isPending || status === "loading"}
            onClick={() => upgrade.mutate()}>
            Upgrade my account to host
          </Button>
        )}
      </Container>
      <HowItWorks />
      <Features />
    </>
  );
}
