"use client";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/layouts/PageHeader";
import { RequireAuth } from "@/components/auth/Guards";
import { BookingList } from "@/components/stays/BookingList";
import { Container, Text } from "@/components/ui/Typography";
import { bookingsApi } from "@/lib/api/services";
import { ROUTES } from "@/constants/routes";

export default function MyBookings() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["bookings", "mine"], queryFn: () => bookingsApi.mine() });
  const cancel = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => bookingsApi.cancel(id, reason),
    onSuccess: () => { toast.success("Booking cancelled"); qc.invalidateQueries({ queryKey: ["bookings"] }); }, onError: (e) => toast.error(e.message),
  });
  return <RequireAuth><PageHeader eyebrow="Trips" title="My bookings" />
    <Container className="py-10">
      <BookingList loading={q.isLoading} bookings={q.data?.bookings} empty={<Text>No bookings yet. <Link href={ROUTES.stays} className="font-semibold text-brand">Find a stay →</Link></Text>}
        actions={(b) => ["PENDING", "CONFIRMED"].includes(b.status) && { label: "Cancel", variant: "outline", onClick: () => { const reason = window.prompt("Reason for cancelling (optional)") ?? undefined; if (reason !== null) cancel.mutate({ id: b.id, reason }); } }} />
    </Container></RequireAuth>;
}
