"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageHeader } from "@/components/layouts/PageHeader";
import { RequireAuth } from "@/components/auth/Guards";
import { BookingList } from "@/components/stays/BookingList";
import { Container, Text } from "@/components/ui/Typography";
import { bookingsApi } from "@/lib/api/services";

export default function HostBookings() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["bookings", "host"],
    queryFn: () => bookingsApi.hostList(),
  });
  const done = () => qc.invalidateQueries({ queryKey: ["bookings"] });
  const confirm = useMutation({
    mutationFn: (id: string) => bookingsApi.confirm(id),
    onSuccess: () => {
      toast.success("Booking confirmed");
      done();
    },
    onError: (e) => toast.error(e.message),
  });
  const reject = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      bookingsApi.reject(id, reason),
    onSuccess: () => {
      toast.success("Booking rejected");
      done();
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <RequireAuth role="HOST">
      <PageHeader eyebrow="Hosting" title="Booking requests" />
      <Container className="py-10">
        <BookingList
          showGuest
          loading={q.isLoading}
          bookings={q.data?.bookings}
          empty={<Text>No bookings yet.</Text>}
          actions={(b) =>
            b.status === "PENDING" && [
              {
                label: "Confirm",
                variant: "primary",
                onClick: () => confirm.mutate(b.id),
              },
              {
                label: "Reject",
                variant: "outline",
                onClick: () => {
                  const reason = window.prompt("Reason (min 5 characters)");
                  if (reason) reject.mutate({ id: b.id, reason });
                },
              },
            ]
          }
        />
      </Container>
    </RequireAuth>
  );
}
