"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  ChevronDown,
  Home,
  LogOut,
  Search,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { NAV_LINKS, SITE } from "@/constants/site";
import { AUTH_PATHS, ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { SearchBar } from "@/components/stays/SearchBar";
import { useScrolled } from "@/hooks/useScrolled";
import { useSearchUi } from "@/stores/search-ui.store";
import { cn, fullName } from "@/lib/utils";
import { Logo } from "../ui/Logo";
import { NotificationBell } from "./NotificationBell";

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <span className="relative flex h-5 w-6 flex-col items-center justify-center">
      <span
        className={cn(
          "block h-0.5 w-6 rounded-full bg-current transition-all duration-300 ease-out",
          open ? "translate-y-1.75 rotate-45" : "",
        )}
      />
      <span
        className={cn(
          "my-1.25 block h-0.5 w-6 rounded-full bg-current transition-all duration-200 ease-out",
          open ? "scale-x-0 opacity-0" : "opacity-100",
        )}
      />
      <span
        className={cn(
          "block h-0.5 w-6 rounded-full bg-current transition-all duration-300 ease-out",
          open ? "-translate-y-1.75 -rotate-45" : "",
        )}
      />
    </span>
  );
}

function UserMenu() {
  const { user, isHost, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const name = fullName(user?.profile, user?.email?.split("@")[0] ?? "Account");
  const item =
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-sand";

  return (
    <div
      className="relative"
      onBlur={(e) =>
        !e.currentTarget.contains(e.relatedTarget) && setOpen(false)
      }>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white p-1 sm:gap-2 sm:pl-1 sm:pr-3 hover:shadow-sm">
        <Avatar
          src={user?.profile?.thumbnailUrl ?? user?.profile?.avatarUrl}
          name={name}
        />
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">
          {user?.profile?.firstName ?? name}
        </span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div
          className="absolute right-0 mt-5 w-56 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/5"
          onClick={() => setOpen(false)}>
          <Link className={item} href={ROUTES.profile}>
            <UserIcon size={16} />
            Profile
          </Link>
          <Link className={item} href={ROUTES.bookings}>
            <CalendarCheck size={16} />
            My bookings
          </Link>
          {isHost ? (
            <>
              <Link className={item} href={ROUTES.hostListings}>
                <Home size={16} />
                My listings
              </Link>
              <Link className={item} href={ROUTES.hostBookings}>
                <CalendarCheck size={16} />
                Host bookings
              </Link>
            </>
          ) : (
            <Link className={item} href={ROUTES.becomeHost}>
              <Home size={16} />
              Become a host
            </Link>
          )}
          <button
            type="button"
            className={cn(item, "w-full text-red-600")}
            onClick={logout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

function NavSearchPill({ onClick }: { onClick: () => void }) {
  const sp = useSearchParams();
  const where = sp.get("city") || "Anywhere";
  const ci = sp.get("checkIn");
  const co = sp.get("checkOut");
  const when =
    ci && co
      ? `${shortDate(ci)} – ${shortDate(co)}`
      : ci
        ? `From ${shortDate(ci)}`
        : sp.get("flexible")
          ? "Flexible"
          : "Any week";
  const g = Number(sp.get("guests") || 0);
  const who = g ? `${g} guest${g === 1 ? "" : "s"}` : "Add guests";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open search"
      className="flex max-w-full items-center rounded-full border border-black/10 bg-white py-1.5 pl-2 pr-1.5 text-sm shadow-sm transition hover:shadow-md">
      <span className="max-w-36 truncate px-3 font-semibold">{where}</span>
      <span className="hidden h-5 w-px bg-black/10 sm:block" />
      <span className="hidden px-3 font-medium text-black/70 sm:block">
        {when}
      </span>
      <span className="hidden h-5 w-px bg-black/10 md:block" />
      <span className="hidden px-3 text-black/55 md:block">{who}</span>
      <span className="ml-1 flex size-8 items-center justify-center rounded-full bg-brand text-white">
        <Search size={15} />
      </span>
    </button>
  );
}

function NavSearchPanel({
  onSearch,
}: {
  onSearch: (q: URLSearchParams) => void;
}) {
  const sp = useSearchParams();
  return (
    <SearchBar
      key={sp.toString()}
      initialCity={sp.get("city") ?? ""}
      initialCheckIn={sp.get("checkIn") ?? ""}
      initialCheckOut={sp.get("checkOut") ?? ""}
      initialGuests={Number(sp.get("guests") || 2)}
      onSearch={onSearch}
    />
  );
}

export default function Navbar() {
  const { status } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const scrolled = useScrolled(300);
  const open = useSearchUi((s) => s.open);
  const setOpen = useSearchUi((s) => s.setOpen);

  const isAuthPage = AUTH_PATHS.some((route) => path.startsWith(route));
  const isHome = path === ROUTES.home;

  useEffect(() => {
    setMobile(false);
    setOpen(false);
  }, [path, setOpen]);

  useEffect(() => {
    if (!open) return;
    const y0 = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - y0) > 80 && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  useEffect(() => {
    if (!mobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobile]);

  if (isAuthPage) return null;

  const showLinks = open || (isHome && !scrolled);
  const layer =
    "absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out";

  return (
    <>
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-55 bg-black/30 transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <header
        className={cn(
          "sticky top-0 z-70 border-b transition-colors duration-300",
          mobile
            ? "border-transparent bg-transparent"
            : "border-black/5 bg-cream/95 backdrop-blur",
        )}>
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
          <div className="shrink-0">
            <Logo src="/logo-blue.png" />
          </div>
          <div className="relative hidden h-12 min-w-0 flex-1 md:block">
            <nav
              className={cn(
                layer,
                "gap-1",
                showLinks
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-2 opacity-0",
              )}>
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-sm font-medium text-black/65 transition-colors hover:text-ink",
                    path === l.href && "font-semibold text-ink",
                  )}>
                  {l.label}
                </Link>
              ))}
            </nav>
            <div
              className={cn(
                layer,
                showLinks
                  ? "pointer-events-none scale-90 opacity-0"
                  : "scale-100 opacity-100",
              )}>
              <Suspense fallback={null}>
                <NavSearchPill onClick={() => setOpen(true)} />
              </Suspense>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {status === "loading" ? (
              <Skeleton className="h-9 w-20 rounded-full sm:w-28" />
            ) : status === "authenticated" ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <UserMenu />
                <NotificationBell />
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Button href={ROUTES.signin} variant="ghost" size="md">
                  Sign in
                </Button>
                <Button href={ROUTES.signup} variant="dark" size="md">
                  Sign up
                </Button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setMobile((prev) => !prev)}
              aria-expanded={mobile}
              aria-controls="mobile-nav-drawer"
              aria-label={mobile ? "Close menu" : "Open menu"}
              className="flex size-10 shrink-0 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sand md:hidden">
              <HamburgerIcon open={mobile} />
            </button>
          </div>
        </div>

        <div
          inert={!open}
          aria-hidden={!open}
          className={cn(
            "absolute inset-x-0 top-full bg-cream/95 backdrop-blur transition-[clip-path,opacity] duration-300 ease-out",
            open
              ? "opacity-100 [clip-path:inset(0_0_-720px_0)]"
              : "pointer-events-none opacity-0 [clip-path:inset(0_0_100%_0)]",
          )}>
          <div className="mx-auto max-w-6xl px-4 pb-6 pt-1 max-md:max-h-[calc(100dvh-6rem)] max-md:overflow-y-auto">
            <Suspense fallback={null}>
              <NavSearchPanel
                onSearch={(q) => {
                  setOpen(false);
                  router.push(`${ROUTES.stays}?${q.toString()}`);
                }}
              />
            </Suspense>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobile}
        className={cn(
          "fixed inset-0 z-60 flex h-dvh flex-col justify-between bg-cream px-6 pb-8 pt-24 transition-transform duration-300 ease-out md:hidden",
          mobile
            ? "pointer-events-auto translate-x-0"
            : "pointer-events-none -translate-x-full",
        )}>
        <div className="flex flex-1 flex-col justify-between overflow-y-auto">
          <nav className="space-y-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobile(false)}
                className={cn(
                  "block rounded-xl px-4 py-3.5 text-lg font-medium transition-colors hover:bg-sand",
                  path === l.href
                    ? "bg-sand font-semibold text-ink"
                    : "text-black/80",
                )}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="pt-6">
            {status === "guest" && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href={ROUTES.signin} variant="outline" full>
                  Sign in
                </Button>
                <Button href={ROUTES.signup} variant="dark" full>
                  Sign up
                </Button>
              </div>
            )}
            <p className="mt-6 border-t border-black/10 pt-4 text-center text-xs text-black/45">
              {SITE.tagline}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
