"use client";

import { useState } from "react";
import Link from "next/link";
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
import { usePathname } from "next/navigation";
import { AUTH_PATHS } from "@/constants/routes";
import { Logo } from "../ui/Logo";
import { useRouter } from "next/navigation";
import ArrowRight from "../icons/ArrowRight";

export default function Footer() {
  const { isHost, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [pressed, setPressed] = useState(false);
  const visible = (l: FooterLink) => !(l.hideForHost && (isHost || isLoading));

  const isAuthPage = AUTH_PATHS.some((route) => pathname.startsWith(route));

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    setPressed(true);

    setTimeout(() => {
      router.push("/contact");
    }, 180);
  };

  return (
    <div>
      {!isAuthPage && (
        <footer className="mt-20 bg-ink text-white/70">
          <div className="media-container-page pt-12">
            <Link
              href="/contact"
              onClick={handleClick}
              className="group relative flex items-center justify-between overflow-hidden rounded-xs px-1 py-2 sm:py-3 md:py-5">
              <span
                className={`absolute inset-0 z-0 translate-y-full bg-brand transition-transform duration-500 ease-out group-hover:translate-y-0 ${
                  pressed ? "translate-y-0" : "translate-y-full"
                }`}
              />

              <span className="[@media(min-width:395px)]:heading-h1 heading-h3 relative z-10 uppercase tracking-tight transition-colors duration-300 group-hover:text-white">
                Get in touch
              </span>

              <ArrowRight className="relative z-10 h-16 w-16 shrink-0 text-brand transition-colors duration-300 group-hover:text-white md:h-28 md:w-28" />
            </Link>
            <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
              <div>
                <Logo src="/logo-white.png" />
                <p className="mt-3 max-w-xs text-sm leading-relaxed">
                  {SITE.tagline}. Fully-furnished apartments, hand-checked by
                  us, with clear pricing.
                </p>
                <div className="mt-5 space-y-2 text-sm">
                  <a
                    href={`mailto:${SITE.email}`}
                    className="flex items-center gap-2 hover:text-white">
                    <Mail size={15} />
                    {SITE.email}
                  </a>
                  <a
                    href={`tel:${SITE.phone}`}
                    className="flex items-center gap-2 hover:text-white">
                    <Phone size={15} />
                    {SITE.phone}
                  </a>
                </div>
              </div>
              {FOOTER_LINKS.map((g) => (
                <div key={g.title}>
                  <p className="mb-4 text-sm font-bold text-white">{g.title}</p>
                  <ul className="space-y-2.5 text-sm">
                    {g.links.filter(visible).map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="hover:text-white">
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
                    className="hover:text-white">
                    <I size={16} />
                  </a>
                ))}
              </div>
            </Container>
          </div>
        </footer>
      )}
    </div>
  );
}
