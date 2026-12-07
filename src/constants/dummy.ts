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

/** Shown until real properties are published. */
export const DUMMY_STAYS: StayCard[] = [
  {
    id: "d1",
    title: "Skyline 2-Bed Penthouse",
    area: "Maitama",
    price: 150000,
    beds: 2,
    baths: 2,
    guests: 4,
    rating: 4.9,
    tag: "Guest favourite",
    image: img("photo-1522708323590-d24dbb6b0267"),
  },
  {
    id: "d2",
    title: "Cozy Studio Retreat",
    area: "Wuse 2",
    price: 65000,
    beds: 1,
    baths: 1,
    guests: 2,
    rating: 4.7,
    image: img("photo-1560448204-e02f11c3d0e2"),
  },
  {
    id: "d3",
    title: "Modern 3-Bed Residence",
    area: "Asokoro",
    price: 220000,
    beds: 3,
    baths: 3,
    guests: 6,
    rating: 4.8,
    tag: "Verified",
    image: img("photo-1505691938895-1758d7feb511"),
  },
  {
    id: "d4",
    title: "Garden View 1-Bed",
    area: "Jabi",
    price: 85000,
    beds: 1,
    baths: 1,
    guests: 3,
    rating: 4.6,
    image: img("photo-1493809842364-78817add7ffb"),
  },
  {
    id: "d5",
    title: "Executive 2-Bed Suite",
    area: "Gwarinpa",
    price: 110000,
    beds: 2,
    baths: 2,
    guests: 4,
    rating: 4.8,
    image: img("photo-1484154218962-a197022b5858"),
  },
  {
    id: "d6",
    title: "Designer Loft Apartment",
    area: "Central Area",
    price: 130000,
    beds: 2,
    baths: 1,
    guests: 4,
    rating: 4.9,
    tag: "New",
    image: img("photo-1536376072261-38c75010e6c9"),
  },
];
