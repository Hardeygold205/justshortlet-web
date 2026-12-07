import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  src: string;
  width?: string;
  height?: string;
};

export const Logo = ({ src, width, height }: LogoProps) => (
  <Link
    href="/"
    className="inline-flex shrink-0 items-center py-1 transition-opacity hover:opacity-85">
    <Image
      src={src}
      width={100}
      height={36}
      alt="justshortlet logo"
      priority
      className="h-auto w-20 sm:w-24 md:w-25"
    />
  </Link>
);
