"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Eye,
  Home,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/layouts/PageHeader";
import { RequireAuth } from "@/components/auth/Guards";
import { ListingFormModal } from "@/components/host/ListingFormModal";
import { Badge, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Container, Text } from "@/components/ui/Typography";
import { propertiesApi } from "@/lib/api/services";
import { ROUTES } from "@/constants/routes";
import { cn, coverUrl, naira } from "@/lib/utils";
import type { Property } from "@/types/api";

const tone: Record<string, "green" | "amber" | "red" | "gray"> = {
  PUBLISHED: "green",
  PENDING_REVIEW: "amber",
  DRAFT: "gray",
  REJECTED: "red",
  SUSPENDED: "red",
  ARCHIVED: "gray",
};

const STATUS_TABS = [
  { value: "ALL", label: "All" },
  { value: "PUBLISHED", label: "Published" },
  { value: "PENDING_REVIEW", label: "Pending review" },
  { value: "DRAFT", label: "Draft" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "ARCHIVED", label: "Archived" },
] as const;

type SortOption = "default" | "price_asc" | "price_desc" | "title_asc";

export default function HostListings() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("default");

  const q = useQuery({
    queryKey: ["properties", "mine"],
    queryFn: propertiesApi.mine,
  });

  const listings: Property[] = useMemo(() => {
    const raw = q.data as unknown;
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray((raw as { properties?: unknown }).properties)) {
      return (raw as { properties: Property[] }).properties;
    }
    return [];
  }, [q.data]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: listings.length };
    for (const p of listings) {
      counts[p.status] = (counts[p.status] ?? 0) + 1;
    }
    return counts;
  }, [listings]);

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((p) => {
      if (p.city?.trim()) set.add(p.city.trim());
    });
    return Array.from(set).sort();
  }, [listings]);

  const availableTypes = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((p) => {
      if (p.type?.trim()) set.add(p.type.trim());
    });
    return Array.from(set).sort();
  }, [listings]);

  const filteredListings = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();

    const filtered = listings.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (cityFilter !== "ALL" && (p.city ?? "") !== cityFilter) return false;
      if (typeFilter !== "ALL" && p.type !== typeFilter) return false;
      if (needle) {
        const hay =
          `${p.title} ${p.city ?? ""} ${p.address ?? ""} ${p.type}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...filtered].sort(
        (a, b) => Number(a.pricePerNight) - Number(b.pricePerNight),
      );
    }
    if (sortBy === "price_desc") {
      return [...filtered].sort(
        (a, b) => Number(b.pricePerNight) - Number(a.pricePerNight),
      );
    }
    if (sortBy === "title_asc") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return filtered;
  }, [listings, statusFilter, cityFilter, typeFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    statusFilter !== "ALL" ||
    cityFilter !== "ALL" ||
    typeFilter !== "ALL" ||
    searchQuery.trim() !== "" ||
    sortBy !== "default";

  const resetFilters = () => {
    setStatusFilter("ALL");
    setCityFilter("ALL");
    setTypeFilter("ALL");
    setSearchQuery("");
    setSortBy("default");
  };

  const submit = useMutation({
    mutationFn: propertiesApi.submit,
    onSuccess: () => {
      toast.success("Submitted for review");
      qc.invalidateQueries({ queryKey: ["properties"] });
    },
    onError: (e) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: propertiesApi.remove,
    onSuccess: () => {
      toast.success("Listing deleted");
      qc.invalidateQueries({ queryKey: ["properties"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <RequireAuth role="HOST">
      <PageHeader
        eyebrow="Hosting"
        title="My listings"
        text="Create, review and publish your apartments."
      />
      <Container className="space-y-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-black/60">
            {listings.length
              ? `Showing ${filteredListings.length} of ${listings.length} listing${listings.length === 1 ? "" : "s"}`
              : "Manage your shortlet properties"}
          </p>
          <Button
            size="md"
            onClick={() => {
              setEditingProperty(null);
              setModalOpen(true);
            }}>
            <Plus size={16} />
            New listing
          </Button>
        </div>

        {!q.isLoading && listings.length > 0 && (
          <div className="space-y-3 rounded-2xl border border-black/10 bg-white p-4 shadow-2xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {STATUS_TABS.map((tab) => {
                const count = statusCounts[tab.value] ?? 0;
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                      active
                        ? "border-ink bg-ink text-white"
                        : "border-black/10 bg-cream/60 text-black/70 hover:border-black/25 hover:text-ink",
                    )}>
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.2 text-[10px]",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-black/5 text-black/60",
                      )}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, street, or area…"
                  className="h-10 w-full rounded-xl border border-black/10 bg-white pl-9 pr-8 text-sm outline-none transition focus:border-brand"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-black/45 hover:bg-sand hover:text-ink">
                    <X size={13} />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter by area"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink outline-none focus:border-brand">
                <option value="ALL">All areas</option>
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by property type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink outline-none focus:border-brand">
                <option value="ALL">All types</option>
                {availableTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort listings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm text-ink outline-none focus:border-brand">
                <option value="default">Sort: Recent</option>
                <option value="price_asc">Price: Low to high</option>
                <option value="price_desc">Price: High to low</option>
                <option value="title_asc">Title: A – Z</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-black/10 px-3.5 text-xs font-semibold text-black/70 transition hover:bg-sand hover:text-ink">
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>
          </div>
        )}

        {q.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : !listings.length ? (
          <Card className="py-12 text-center">
            <Text>You have no listings yet.</Text>
            <div className="mt-4">
              <Button
                onClick={() => {
                  setEditingProperty(null);
                  setModalOpen(true);
                }}>
                <Plus size={16} />
                Create your first listing
              </Button>
            </div>
          </Card>
        ) : filteredListings.length === 0 ? (
          <Card className="py-12 text-center">
            <Text>No listings match your current filters.</Text>
            <div className="mt-4">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                <RotateCcw size={14} />
                Reset filters
              </Button>
            </div>
          </Card>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-white text-left shadow-2xs">
            <div className="hidden border-b border-black/5 bg-cream/60 px-5 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-black/45 md:grid md:grid-cols-[2.2fr_1.1fr_1fr_1fr_220px] md:items-center md:gap-4">
              <span className="text-left">Listing</span>
              <span className="text-left">Area &amp; Specs</span>
              <span className="text-left">Rate</span>
              <span className="text-left">Status</span>
              <span className="text-left">Actions</span>
            </div>

            <div className="divide-y divide-black/6">
              {filteredListings.map((p) => {
                const thumb = coverUrl(p.images);
                const isSubmitting =
                  submit.isPending && submit.variables === p.id;
                const isRemoving =
                  remove.isPending && remove.variables === p.id;

                return (
                  <div
                    key={p.id}
                    className="flex flex-col gap-3.5 p-4 text-left transition-colors hover:bg-cream/40 md:grid md:grid-cols-[2.2fr_1.1fr_1fr_1fr_220px] md:items-center md:gap-4 md:px-5 md:py-4">
                    <div className="flex min-w-0 items-start gap-3.5 text-left md:items-center">
                      <Link
                        href={ROUTES.stay(p.id)}
                        className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand ring-1 ring-black/5 sm:h-14 sm:w-18">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={p.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-black/30">
                            <Home size={18} />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1 text-left">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={ROUTES.stay(p.id)}
                            className="line-clamp-2 text-left text-sm font-bold leading-snug text-ink hover:underline md:line-clamp-1">
                            {p.title}
                          </Link>
                          <span className="shrink-0 md:hidden">
                            <Badge tone={tone[p.status] ?? "gray"}>
                              {p.status.replace("_", " ")}
                            </Badge>
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-left text-xs text-black/60 md:hidden">
                          <span>{p.city ?? "Abuja"}</span>
                          <span>·</span>
                          <span>
                            {p.bedrooms} bed · {p.bathrooms} bath
                          </span>
                          <span>·</span>
                          <span className="font-bold text-ink">
                            {naira(p.pricePerNight)}
                            <span className="font-normal text-black/50">
                              /night
                            </span>
                          </span>
                        </div>

                        <p className="mt-0.5 hidden text-left text-xs text-black/50 md:block">
                          {p.type} · Max {p.maxGuests} guest
                          {p.maxGuests === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>

                    <div className="hidden text-left text-xs text-black/65 md:block">
                      <p className="font-medium text-ink">
                        {p.city ?? "Abuja"}
                      </p>
                      <p className="mt-0.5 text-black/55">
                        {p.bedrooms} bed · {p.bathrooms} bath
                      </p>
                    </div>

                    <div className="hidden text-left text-sm md:block">
                      <span className="font-extrabold text-ink">
                        {naira(p.pricePerNight)}
                      </span>
                      <span className="block text-[11px] text-black/50">
                        per night
                      </span>
                    </div>

                    <div className="hidden text-left md:flex md:items-center md:justify-start">
                      <Badge tone={tone[p.status] ?? "gray"}>
                        {p.status.replace("_", " ")}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-end gap-1 border-t border-black/5 pt-3 md:justify-start md:border-t-0 md:pt-0">
                      <Link
                        href={ROUTES.stay(p.id)}
                        aria-label={`Preview ${p.title}`}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-black/10 px-3 text-xs font-semibold text-black/70 transition hover:bg-sand hover:text-ink">
                        <Eye size={14} />
                        <span className="sm:hidden">View</span>
                      </Link>

                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 sm:flex-initial"
                        onClick={() => {
                          setEditingProperty(p);
                          setModalOpen(true);
                        }}>
                        <Pencil size={14} />
                        Edit
                      </Button>

                      {p.status === "DRAFT" && (
                        <Button
                          size="sm"
                          className="flex-1 sm:flex-initial"
                          loading={isSubmitting}
                          onClick={() => submit.mutate(p.id)}>
                          Submit
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${p.title}`}
                        className="shrink-0 text-red-600 hover:bg-red-50"
                        loading={isRemoving}
                        onClick={() => remove.mutate(p.id)}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Container>

      <ListingFormModal
        open={modalOpen}
        editing={editingProperty}
        onClose={() => setModalOpen(false)}
      />
    </RequireAuth>
  );
}
