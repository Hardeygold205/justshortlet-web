"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layouts/PageHeader";
import { StayCard, toStay } from "@/components/stays/StayCard";
import { Container, Text } from "@/components/ui/Typography";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { propertiesApi } from "@/lib/api/services";
import { AREAS } from "@/constants/site";

function Stays() {
  const sp = useSearchParams();
  const [f, setF] = useState({ city: sp.get("city") ?? "", guests: sp.get("guests") ?? "", checkIn: sp.get("checkIn") ?? "", checkOut: "", maxPrice: "" });
  const [applied, setApplied] = useState(f);
  const [page, setPage] = useState(1);
  const q = useQuery({
    queryKey: ["stays", applied, page],
    queryFn: () => propertiesApi.list({ page, limit: 12, city: applied.city || undefined, guests: Number(applied.guests) || undefined, checkIn: applied.checkIn || undefined, checkOut: applied.checkOut || undefined, maxPrice: Number(applied.maxPrice) || undefined }),
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const p = q.data?.pagination;
  return (
    <Container className="py-10">
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied(f); }} className="mb-8 grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_auto]">
        <label><span className="mb-1.5 block text-sm font-semibold">Area</span><select value={f.city} onChange={set("city")} className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm"><option value="">Anywhere</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
        <Input label="Check-in" type="date" value={f.checkIn} onChange={set("checkIn")} />
        <Input label="Check-out" type="date" value={f.checkOut} onChange={set("checkOut")} />
        <Input label="Guests" type="number" min={1} value={f.guests} onChange={set("guests")} />
        <Input label="Max price (₦)" type="number" min={0} value={f.maxPrice} onChange={set("maxPrice")} />
        <Button className="self-end">Search</Button>
      </form>
      {q.isLoading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}</div>
        : q.data?.properties.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{q.data.properties.map((x) => <StayCard key={x.id} s={toStay(x)} />)}</div>
        : <Text className="py-20 text-center">No stays match your search yet. Try different dates or areas.</Text>}
      {p && p.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <Button variant="outline" size="sm" disabled={!p.hasPrevPage} onClick={() => setPage(page - 1)}>← Previous</Button>
          <span className="text-sm text-black/60">Page {p.currentPage} of {p.totalPages}</span>
          <Button variant="outline" size="sm" disabled={!p.hasNextPage} onClick={() => setPage(page + 1)}>Next →</Button>
        </div>)}
    </Container>
  );
}
export default function StaysPage() { return <><PageHeader eyebrow="Explore" title="Find your stay" text="Verified apartments across Abuja." /><Suspense><Stays /></Suspense></>; }
