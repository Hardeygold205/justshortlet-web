"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CalendarCheck,
  ChevronDown,
  Home,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { NAV_LINKS, SITE } from "@/constants/site";
import { AUTH_PATHS, ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { SearchBar } from "@/components/stays/SearchBar";
import { cn, fullName } from "@/lib/utils";
import { Logo } from "../ui/Logo";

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
        className="flex items-center gap-2 rounded-full border border-black/10 bg-white py-1 pl-1 pr-3 hover:shadow-sm">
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

function NavbarSearchPill() {
  const sp = useSearchParams();
  return (
    <SearchBar
      compact
      initialCity={sp.get("city") ?? ""}
      initialCheckIn={sp.get("checkIn") ?? ""}
      initialCheckOut={sp.get("checkOut") ?? ""}
      initialGuests={Number(sp.get("guests") || 2)}
    />
  );
}

export default function Navbar() {
  const { status } = useAuth();
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isAuthPage = AUTH_PATHS.some((route) => path.startsWith(route));
  const isHomePage = path === ROUTES.home;
  const isStaysIndex = path === ROUTES.stays;

  useEffect(() => {
    setMobile(false);
  }, [path]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobile]);

  if (isAuthPage) return null;

  const showCompactSearch = !isStaysIndex && (!isHomePage || scrolled);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-60 border-b transition-all duration-300",
          mobile
            ? "border-transparent bg-transparent"
            : "border-black/5 bg-cream/90 backdrop-blur",
        )}>
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo src="/logo-blue.png" />

          {showCompactSearch ? (
            <div className="hidden flex-1 justify-center md:flex">
              <Suspense fallback={null}>
                <NavbarSearchPill />
              </Suspense>
            </div>
          ) : (
            <nav className="hidden items-center gap-1 md:flex">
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
          )}

          <div className="flex items-center">
            {status === "loading" ? (
              <Skeleton className="h-9 w-28 rounded-full" />
            ) : status === "authenticated" ? (
              <UserMenu />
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
              className="flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-sand md:hidden">
              <HamburgerIcon open={mobile} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobile}
        className={cn(
          "fixed inset-0 z-50 flex h-dvh w-screen flex-col justify-between bg-cream px-6 pb-8 pt-24 transition-transform duration-300 ease-out md:hidden",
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
