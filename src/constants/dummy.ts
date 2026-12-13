const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
export const DUMMY_HERO = img("photo-1502672260266-1c1ef2d93688");

export type StayCard = {
  id: string;
  title: string;
  area: string;
  price: number;
  beds: number;
  baths: number;
  guests: number;
  image?: string;
  tag?: string;
  rating?: number;
  href?: string;
};