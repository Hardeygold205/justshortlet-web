"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  Twitter,
} from "lucide-react";
import { FOOTER_LINKS, SITE, type FooterLink } from "@/constants/site";
import { Container } from "@/components/ui/Typography";
import { useAuth } from "@/hooks/useAuth";
import { AUTH_PATHS } from "@/constants/routes";
import { Logo } from "../ui/Logo";
import ArrowRight from "../icons/ArrowRight";

export default function Footer() {
  const { isHost, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [pressed, setPressed] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const navigatingRef = useRef(false);

  const resetPressState = () => {
    navigatingRef.current = false;
    setPressed(false);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    resetPressState();
  }, [pathname]);

  useEffect(() => {
    const handlePageHide = () => resetPressState();
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    setPressed(true);
  };

  const handlePointerEnd = () => {
    if (!navigatingRef.current) {
      setPressed(false);
    }
  };

  const isLinkVisible = (l: FooterLink) => {
    if (l.hideForHost && (isHost || isLoading)) return false;
    if (l.hideForGuest && (!isHost || isLoading)) return false;
    return true;
  };

  const isAuthPage = AUTH_PATHS.some((route) => pathname.startsWith(route));

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setPressed(true);
    setTimeout(() => {
      router.push("/contact");
    }, 180);
  };

  if (isAuthPage) return null;

  return (
    <footer className="mt-20 bg-ink text-white/70">
      <div className="container-phone md:media-container-page pt-10 md:pt-14">
        <Container>
          <Link
            href="/contact"
            data-pressed={pressed ? "true" : "false"}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onPointerLeave={handlePointerEnd}
            onClick={handleClick}
            className="group relative flex items-center justify-between overflow-hidden rounded-xl border-b border-white/10 py-5 transition-all duration-300 hover:px-1 sm:py-6 md:py-8 md:hover:px-8">
            <span
              className={`absolute inset-0 z-0 bg-brand transition-transform duration-500 ease-out group-hover:translate-y-0 ${
                pressed ? "translate-y-0" : "translate-y-full"
              }`}
            />

            <span className="[@media(min-width:395px)]:heading-h1 heading-h3 relative z-10 uppercase tracking-tight text-white transition-colors duration-300">
              Get in touch
            </span>

            <ArrowRight className="relative z-10 h-12 w-12 shrink-0 text-brand transition-all duration-300 group-hover:translate-x-1 group-hover:text-white sm:h-16 sm:w-16 md:h-24 md:w-24" />
          </Link>
        </Container>

        <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo src="/logo-white.png" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed">
              {SITE.tagline}. Fully-furnished apartments, hand-checked by us,
              with clear pricing.
            </p>
            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href={`mailto:${SITE.email}`}
                className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Mail size={15} className="shrink-0" />
                {SITE.email}
              </a>
              <a
                href={`tel:${SITE.phone}`}
                className="flex items-center gap-2.5 transition-colors hover:text-white">
                <Phone size={15} className="shrink-0" />
                {SITE.phone}
              </a>
            </div>
          </div>

          {FOOTER_LINKS.map((g) => (
            <div key={g.title}>
              <p className="mb-4 text-sm font-bold text-white">{g.title}</p>
              <ul className="space-y-2.5 text-sm">
                {g.links.filter(isLinkVisible).map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Container>

        <Container className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-xs sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <div className="flex gap-4">
            {[Instagram, Twitter, Facebook, Linkedin].map((I, i) => (
              <a
                key={i}
                href="#"
                aria-label="social"
                className="transition-colors hover:text-white">
                <I size={16} />
              </a>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  );
}
