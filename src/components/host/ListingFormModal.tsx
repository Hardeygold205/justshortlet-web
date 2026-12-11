// src/components/host/ListingFormModal.tsx
"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, ImagePlus, Loader2, Plus, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { propertiesApi, uploadsApi } from "@/lib/api/services";
import { AREA_SUGGESTIONS } from "@/constants/stays-data";
import { cn } from "@/lib/utils";
import type { Property } from "@/types/api";

const PROPERTY_TYPES = [
  "APARTMENT",
  "HOUSE",
  "DUPLEX",
  "STUDIO",
  "PENTHOUSE",
  "VILLA",
  "OTHER",
] as const;

const CANCELLATION_POLICIES = [
  "FLEXIBLE",
  "MODERATE",
  "STRICT",
  "NON_REFUNDABLE",
] as const;

interface UploadedDraftImage {
  uploadId: string;
  url: string;
  existingImageId?: string;
}

interface Props {
  open: boolean;
  editing?: Property | null;
  onClose: () => void;
}

export function ListingFormModal({ open, editing, onClose }: Props) {
  const qc = useQueryClient();

  const amenitiesQuery = useQuery({
    queryKey: ["amenities"],
    queryFn: propertiesApi.amenities,
    enabled: open,
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] =
    useState<(typeof PROPERTY_TYPES)[number]>("APARTMENT");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Maitama");
  const [stateName, setStateName] = useState("Abuja");
  const [country, setCountry] = useState("Nigeria");
  const [latitude, setLatitude] = useState("9.0820");
  const [longitude, setLongitude] = useState("7.4980");

  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("2");
  const [beds, setBeds] = useState("2");
  const [maxGuests, setMaxGuests] = useState("4");

  const [pricePerNight, setPricePerNight] = useState("");
  const [cleaningFee, setCleaningFee] = useState("0");
  const [minNights, setMinNights] = useState("1");
  const [maxNights, setMaxNights] = useState("30");
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOutTime, setCheckOutTime] = useState("11:00");
  const [cancellationPolicy, setCancellationPolicy] =
    useState<(typeof CANCELLATION_POLICIES)[number]>("MODERATE");

  const [selectedAmenityIds, setSelectedAmenityIds] = useState<string[]>([]);
  const [ruleInput, setRuleInput] = useState("");
  const [houseRules, setHouseRules] = useState<string[]>([
    "No smoking indoors",
    "No parties or events",
  ]);

  const [images, setImages] = useState<UploadedDraftImage[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [uploading, setUploading] = useState(false);

  // Populate form when editing an existing listing
  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDescription(editing.description ?? "");
      setType(
        (PROPERTY_TYPES.includes(editing.type as never)
          ? editing.type
          : "APARTMENT") as (typeof PROPERTY_TYPES)[number],
      );
      setAddress(editing.address ?? "");
      setCity(editing.city ?? "Maitama");
      setStateName(editing.state ?? "Abuja");
      setBedrooms(String(editing.bedrooms));
      setBathrooms(String(editing.bathrooms));
      setBeds(String(editing.beds || 1));
      setMaxGuests(String(editing.maxGuests));
      setPricePerNight(String(editing.pricePerNight));
      setCleaningFee(String(editing.cleaningFee ?? 0));
      setMinNights(String(editing.minNights || 1));
      setCheckInTime(editing.checkInTime || "14:00");
      setCheckOutTime(editing.checkOutTime || "11:00");
      setCancellationPolicy(
        (CANCELLATION_POLICIES.includes(editing.cancellationPolicy as never)
          ? editing.cancellationPolicy
          : "MODERATE") as (typeof CANCELLATION_POLICIES)[number],
      );
      setSelectedAmenityIds(editing.amenities.map((a) => a.amenity.id));
      setHouseRules(editing.houseRules ?? []);
      const existingImgs = editing.images
        .filter((img) => img.upload?.url)
        .map((img) => ({
          uploadId: img.id,
          url: img.upload!.url,
          existingImageId: img.id,
        }));
      setImages(existingImgs);
      const covIdx = editing.images.findIndex((i) => i.isCover);
      setCoverIndex(covIdx >= 0 ? covIdx : 0);
    } else {
      setTitle("");
      setDescription("");
      setType("APARTMENT");
      setAddress("");
      setCity("Maitama");
      setStateName("Abuja");
      setCountry("Nigeria");
      setLatitude("9.0820");
      setLongitude("7.4980");
      setBedrooms("2");
      setBathrooms("2");
      setBeds("2");
      setMaxGuests("4");
      setPricePerNight("");
      setCleaningFee("0");
      setMinNights("1");
      setMaxNights("30");
      setCheckInTime("14:00");
      setCheckOutTime("11:00");
      setCancellationPolicy("MODERATE");
      setSelectedAmenityIds([]);
      setHouseRules(["No smoking indoors", "No parties or events"]);
      setImages([]);
      setCoverIndex(0);
    }
  }, [open, editing]);

  const handleCitySelect = (nextCity: string) => {
    setCity(nextCity);
    const match = AREA_SUGGESTIONS.find(
      (a) => a.name.toLowerCase() === nextCity.toLowerCase(),
    );
    if (match) {
      setLatitude(match.lat.toFixed(4));
      setLongitude(match.lng.toFixed(4));
    }
  };

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files).slice(0, 20 - images.length);
    if (list.length === 0) {
      toast.error("Maximum 20 photos per property.");
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadsApi.multiple(
        "image",
        list,
        "property-images",
      );
      setImages((prev) => [
        ...prev,
        ...uploaded.map((u) => ({ uploadId: u.id, url: u.url })),
      ]);
      toast.success(
        `Uploaded ${uploaded.length} photo${uploaded.length === 1 ? "" : "s"}`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (submitAfterSave: boolean) => {
      if (title.trim().length < 10) {
        throw new Error("Title must be at least 10 characters.");
      }
      if (!pricePerNight || Number(pricePerNight) <= 0) {
        throw new Error("Nightly price must be greater than 0.");
      }

      const payload: Record<string, unknown> = {
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        state: stateName.trim() || undefined,
        country: country.trim() || undefined,
        latitude: latitude ? Number(latitude) : undefined,
        longitude: longitude ? Number(longitude) : undefined,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        beds: Math.max(1, Number(beds || 1)),
        maxGuests: Math.max(1, Number(maxGuests || 1)),
        pricePerNight: Number(pricePerNight),
        cleaningFee: Number(cleaningFee || 0),
        minNights: Math.max(1, Number(minNights || 1)),
        maxNights: maxNights ? Number(maxNights) : undefined,
        checkInTime,
        checkOutTime,
        houseRules,
        cancellationPolicy,
        amenityIds: selectedAmenityIds,
      };

      const saved = editing
        ? await propertiesApi.update(editing.id, payload)
        : await propertiesApi.create(payload);

      // Attach any newly uploaded images
      const newUploadIds = images
        .filter((img) => !img.existingImageId)
        .map((img) => img.uploadId);

      let latestProperty = saved;
      if (newUploadIds.length > 0) {
        latestProperty = await propertiesApi.attachImages(
          saved.id,
          newUploadIds,
        );
      }

      // Set chosen cover image if available
      const chosenImage = latestProperty.images?.[coverIndex];
      if (chosenImage && !chosenImage.isCover) {
        await propertiesApi.setCover(saved.id, chosenImage.id);
      }

      if (submitAfterSave && latestProperty.status === "DRAFT") {
        await propertiesApi.submit(saved.id);
      }

      return saved;
    },
    onSuccess: (_, submitAfterSave) => {
      toast.success(
        submitAfterSave
          ? "Listing saved and submitted for review!"
          : editing
            ? "Listing updated!"
            : "Listing saved as draft!",
      );
      qc.invalidateQueries({ queryKey: ["properties"] });
      qc.invalidateQueries({ queryKey: ["stays"] });
      qc.invalidateQueries({ queryKey: ["stays-list"] });
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  if (!open) return null;

  const toggleAmenity = (id: string) => {
    setSelectedAmenityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addRule = () => {
    const trimmed = ruleInput.trim();
    if (!trimmed || houseRules.includes(trimmed)) return;
    setHouseRules([...houseRules, trimmed]);
    setRuleInput("");
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-ink">
              {editing ? "Edit apartment listing" : "List a new apartment"}
            </h2>
            <p className="text-xs text-black/55">
              Once published, this apartment automatically replaces dummy stays
              across search and map views.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-black/50 hover:bg-sand hover:text-ink">
            <X size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* BASIC DETAILS */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-black/45">
              1. Property Overview
            </h3>
            <Input
              label="Listing title (min 10 characters)"
              placeholder="e.g. Luxury 2-Bedroom Serviced Apartment in Maitama"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">
                  Property type
                </span>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as (typeof PROPERTY_TYPES)[number])
                  }
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">
                  Cancellation policy
                </span>
                <select
                  value={cancellationPolicy}
                  onChange={(e) =>
                    setCancellationPolicy(
                      e.target.value as (typeof CANCELLATION_POLICIES)[number],
                    )
                  }
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
                  {CANCELLATION_POLICIES.map((c) => (
                    <option key={c} value={c}>
                      {c.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">
                Description
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Highlight power backup, Wi-Fi speed, estate security, proximity to landmarks..."
                className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-brand"
              />
            </label>
          </section>

          {/* LOCATION */}
          <section className="space-y-4 border-t border-black/5 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-black/45">
              2. Location & Map Pin
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">
                  Area / Neighbourhood
                </span>
                <select
                  value={city}
                  onChange={(e) => handleCitySelect(e.target.value)}
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm">
                  {AREA_SUGGESTIONS.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="State"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
              />
              <Input
                label="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>

            <Input
              label="Street address"
              placeholder="e.g. 14 Mississippi Street, Maitama"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Latitude (for map pin)"
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
              <Input
                label="Longitude (for map pin)"
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>
          </section>

          {/* CAPACITY & PRICING */}
          <section className="space-y-4 border-t border-black/5 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-black/45">
              3. Capacity, Pricing & Schedule
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Input
                label="Bedrooms"
                type="number"
                min={0}
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
              />
              <Input
                label="Bathrooms"
                type="number"
                min={0}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
              />
              <Input
                label="Beds"
                type="number"
                min={1}
                value={beds}
                onChange={(e) => setBeds(e.target.value)}
              />
              <Input
                label="Max guests"
                type="number"
                min={1}
                value={maxGuests}
                onChange={(e) => setMaxGuests(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Input
                label="Price / night (₦)"
                type="number"
                min={1}
                placeholder="120000"
                value={pricePerNight}
                onChange={(e) => setPricePerNight(e.target.value)}
              />
              <Input
                label="Cleaning fee (₦)"
                type="number"
                min={0}
                value={cleaningFee}
                onChange={(e) => setCleaningFee(e.target.value)}
              />
              <Input
                label="Min nights"
                type="number"
                min={1}
                value={minNights}
                onChange={(e) => setMinNights(e.target.value)}
              />
              <Input
                label="Max nights"
                type="number"
                min={1}
                value={maxNights}
                onChange={(e) => setMaxNights(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Check-in time (HH:mm)"
                type="time"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
              />
              <Input
                label="Check-out time (HH:mm)"
                type="time"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
              />
            </div>
          </section>

          {/* PHOTOS */}
          <section className="space-y-3 border-t border-black/5 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-black/45">
                4. Apartment Photos ({images.length}/20)
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-sand px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-black/10">
                {uploading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <ImagePlus size={14} />
                )}
                <span>{uploading ? "Uploading…" : "Add photos"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  className="hidden"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div
                    key={img.uploadId}
                    className="group relative aspect-4/3 overflow-hidden rounded-2xl border border-black/10">
                    <img
                      src={img.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setCoverIndex(idx)}
                      className={cn(
                        "absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs",
                        coverIndex === idx
                          ? "bg-brand text-white"
                          : "bg-white/90 text-ink",
                      )}>
                      <Star size={10} />
                      {coverIndex === idx ? "Cover" : "Set cover"}
                    </button>
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => {
                        setImages((prev) => prev.filter((_, i) => i !== idx));
                        if (coverIndex >= idx && coverIndex > 0) {
                          setCoverIndex(coverIndex - 1);
                        }
                      }}
                      className="absolute right-2 top-2 rounded-full bg-black/65 p-1 text-white opacity-0 transition group-hover:opacity-100">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* AMENITIES */}
          <section className="space-y-3 border-t border-black/5 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-black/45">
              5. Amenities
            </h3>
            {amenitiesQuery.isLoading ? (
              <p className="text-xs text-black/50">Loading amenities…</p>
            ) : !amenitiesQuery.data?.length ? (
              <p className="text-xs text-black/50">
                No backend amenities returned yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {amenitiesQuery.data.map((am) => {
                  const selected = selectedAmenityIds.includes(am.id);
                  return (
                    <button
                      key={am.id}
                      type="button"
                      onClick={() => toggleAmenity(am.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                        selected
                          ? "border-ink bg-ink text-white"
                          : "border-black/10 bg-white text-black/75 hover:border-black/30",
                      )}>
                      {selected && <Check size={12} />}
                      {am.name}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* HOUSE RULES */}
          <section className="space-y-3 border-t border-black/5 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-black/45">
              6. House Rules
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={ruleInput}
                onChange={(e) => setRuleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRule();
                  }
                }}
                placeholder="Add a rule (e.g. Valid ID required at check-in)"
                className="flex-1 rounded-xl border border-black/10 px-3.5 py-2 text-sm outline-none focus:border-brand"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRule}>
                <Plus size={14} />
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {houseRules.map((r) => (
                <span
                  key={r}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink">
                  {r}
                  <button
                    type="button"
                    onClick={() =>
                      setHouseRules(houseRules.filter((x) => x !== r))
                    }
                    className="text-black/45 hover:text-ink">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-black/10 bg-cream/60 px-6 py-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            loading={saveMutation.isPending}
            disabled={uploading}
            onClick={() => saveMutation.mutate(false)}>
            Save as draft
          </Button>
          <Button
            type="button"
            loading={saveMutation.isPending}
            disabled={uploading}
            onClick={() => saveMutation.mutate(true)}>
            Save & submit for review
          </Button>
        </div>
      </div>
    </div>
  );
}
