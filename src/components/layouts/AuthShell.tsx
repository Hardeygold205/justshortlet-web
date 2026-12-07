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
    <div className="grid h-dvh overflow-hidden lg:grid-cols-2">
      <div className="relative hidden h-full lg:block">
        <img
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
