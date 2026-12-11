"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  href: string;
  previews?: (string | undefined)[];
  children: React.ReactNode;
};

export function StayRow({ title, href, previews = [], children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [can, setCan] = useState({ prev: false, next: true });
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCan({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scrollBy = (dir: 1 | -1) =>
    ref.current?.scrollBy({
      left: dir * ref.current.clientWidth * 0.85,
      behavior: "smooth",
    });

  // Mouse drag-to-scroll (touch and trackpads already scroll natively).
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    drag.current = {
      down: true,
      moved: false,
      x: e.clientX,
      left: ref.current.scrollLeft,
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current,
      el = ref.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) {
      d.moved = true;
      el.style.scrollSnapType = "none";
      el.style.scrollBehavior = "auto";
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const el = ref.current;
    drag.current.down = false;
    if (el && drag.current.moved) {
      el.style.scrollSnapType = "";
      el.style.scrollBehavior = "";
    }
  };

  const btn =
    "flex size-9 items-center justify-center rounded-full bg-black/5 transition hover:bg-black/10 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-black/5";

  return (
    <section className="py-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link href={href} className="group flex items-center gap-3">
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
            {title}
          </h2>
          <span className="flex size-8 items-center justify-center rounded-full bg-black/5 transition group-hover:bg-black/10">
            <ArrowRight size={16} />
          </span>
        </Link>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            aria-label="Previous"
            disabled={!can.prev}
            onClick={() => scrollBy(-1)}
            className={btn}>
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={!can.next}
            onClick={() => scrollBy(1)}
            className={btn}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={ref}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden">
        {children}
        <Link
          href={href}
          className={cn(
            "group flex aspect-square w-44 shrink-0 snap-start flex-col items-center justify-center gap-4 self-start rounded-3xl bg-white shadow-sm ring-1 ring-black/10 transition hover:shadow-lg",
            "sm:w-52 lg:w-[calc((100%-5rem)/6)]",
          )}>
          <div className="relative h-24 w-28">
            {previews.slice(0, 2).map(
              (src, i) =>
                // eslint-disable-next-line @next/next/no-img-element
                src && (
                  <img
                    key={i}
                    src={src}
                    alt=""
                    className={cn(
                      "absolute size-20 rounded-xl object-cover shadow-md ring-2 ring-white transition group-hover:rotate-0",
                      i === 0
                        ? "left-0 top-3 -rotate-6"
                        : "right-0 top-0 rotate-6",
                    )}
                  />
                ),
            )}
          </div>
          <span className="font-semibold">See all</span>
        </Link>
      </div>
    </section>
  );
}
