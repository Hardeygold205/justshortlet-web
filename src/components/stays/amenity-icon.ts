import {
  Car,
  Film,
  Gamepad2,
  Shirt,
  Sparkles,
  Tv,
  Utensils,
  Waves,
  Wifi,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  wifi: Wifi,
  tv: Tv,
  gamepad: Gamepad2,
  film: Film,
  wind: Wind,
  utensils: Utensils,
  zap: Zap,
  waves: Waves,
  car: Car,
  shirt: Shirt,
};

export const amenityIcon = (icon?: string | null): LucideIcon =>
  (icon && MAP[icon]) || Sparkles;
