import { Heading, Text } from "@/components/ui/Typography";
import { DUMMY_HERO } from "@/constants/dummy";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid h-dvh overflow-hidden lg:grid-cols-[minmax(340px,38%)_1fr]">
      <div className="relative hidden h-full lg:block">
        {/* <img
          src={DUMMY_HERO}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/30" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <Heading as="h2" className="max-w-md">
            Verified homes. Clear prices. Zero stress.
          </Heading>
          <p className="mt-3 text-white/70">
            Join guests and hosts across Abuja.
          </p>
        </div> */}
        <div
          aria-hidden="true"
          className="flex h-full w-full select-none items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#18181B_0%,#27272A_100%)]">
          <svg viewBox="0 0 620 640" className="h-full w-full max-w-155">
            {["stroke-white/10", "letter-trace stroke-white/20"].map((cls) => (
              <text
                key={cls}
                textAnchor="middle"
                fontSize="240"
                fontWeight="800"
                strokeWidth="1.3"
                className={`fill-white/2 ${cls}`}>
                <tspan x="310" y="190">
                  Feel
                </tspan>
                <tspan x="310" y="380">
                  At
                </tspan>
                <tspan x="310" y="570">
                  Home
                </tspan>
              </text>
            ))}
          </svg>
        </div>
      </div>

      <div className="flex h-full flex-col overflow-y-auto overscroll-contain px-6 py-10 sm:px-12">
        <div className="my-auto mx-auto w-full max-w-md">
          <Heading as="h1" className="text-3xl md:text-4xl">
            {title}
          </Heading>
          {subtitle && <Text className="mb-8 mt-2">{subtitle}</Text>}
          {children}
        </div>
      </div>
    </div>
  );
}
