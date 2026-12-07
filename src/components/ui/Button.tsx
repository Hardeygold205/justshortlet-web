import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  dark: "bg-ink text-white hover:bg-black/80",
  outline: "border border-black/15 bg-white hover:bg-sand text-black",
  ghost: "hover:bg-black/5",
  danger: "bg-red-600 text-white hover:bg-red-700",
};
const sizes = {
  sm: "px-3.5 py-2 text-xs",
  md: "px-5 py-3 text-sm",
  lg: "px-7 py-3.5 text-base",
};

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
  href?: string;
  full?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  href,
  full,
  className,
  children,
  disabled,
  ...p
}: Props) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    full && "w-full",
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button className={cls} disabled={disabled || loading} {...p}>
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
