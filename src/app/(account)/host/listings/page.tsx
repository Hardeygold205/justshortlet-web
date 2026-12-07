"use client";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/layouts/PageHeader";
import { RequireAuth } from "@/components/auth/Guards";
import { Badge, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Container, Text } from "@/components/ui/Typography";
import { propertiesApi } from "@/lib/api/services";
import { ROUTES } from "@/constants/routes";
import { naira } from "@/lib/utils";

const tone: Record<string, "green" | "amber" | "red" | "gray"> = { PUBLISHED: "green", PENDING_REVIEW: "amber", DRAFT: "gray", REJECTED: "red", SUSPENDED: "red", ARCHIVED: "gray" };

export default function HostListings() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["properties", "mine"], queryFn: propertiesApi.mine });
  const submit = useMutation({ mutationFn: propertiesApi.submit, onSuccess: () => { toast.success("Submitted for review"); qc.invalidateQueries({ queryKey: ["properties"] }); }, onError: (e) => toast.error(e.message) });
  return <RequireAuth role="HOST"><PageHeader eyebrow="Hosting" title="My listings" text="Create, review and publish your apartments." />
    <Container className="space-y-4 py-10">
      {q.isLoading ? <Skeleton className="h-28" /> : !q.data?.length ? <Text className="py-12 text-center">You have no listings yet. The listing creation form is the next feature to build — the API client is ready (propertiesApi.create).</Text>
        : q.data.map((p) => (
          <Card key={p.id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div><div className="flex items-center gap-3"><Link href={ROUTES.stay(p.id)} className="font-bold hover:underline">{p.title}</Link><Badge tone={tone[p.status] ?? "gray"}>{p.status.replace("_", " ")}</Badge></div><p className="mt-1 text-sm text-black/60">{p.city} · {naira(p.pricePerNight)} / night</p></div>
            {p.status === "DRAFT" && <Button size="sm" loading={submit.isPending} onClick={() => submit.mutate(p.id)}>Submit for review</Button>}
          </Card>))}
    </Container></RequireAuth>;
}
