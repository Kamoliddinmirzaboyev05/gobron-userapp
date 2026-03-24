export interface Field {
  id: string;
  name: string;
  address: string;
  city: string;
  rating: number;
  reviewCount: number;
  pricePerHour: number;
  images: string[];
  amenities: string[];
  size: string;
  surface: string;
  isAvailableNow: boolean;
  workingHours: { open: string; close: string };
  phone: string;
  lat: number;
  lng: number;
  ownerId: string;
}

export const MOCK_FIELDS: Field[] = [
  {
    id: "field-1",
    name: "GoBron Arena",
    address: "Yunusobod tumani, 7-mavze",
    city: "Toshkent",
    rating: 4.8,
    reviewCount: 124,
    pricePerHour: 80000,
    images: [
      "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800",
      "https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800",
    ],
    amenities: ["Duş", "Kiyinish xonasi", "Tekin parking", "Chiroqlar"],
    size: "7x7",
    surface: "Sun'iy o't",
    isAvailableNow: true,
    workingHours: { open: "08:00", close: "23:00" },
    phone: "+998 90 123 45 67",
    lat: 41.3111,
    lng: 69.2797,
    ownerId: "owner-1",
  },
  {
    id: "field-2",
    name: "Sport Life",
    address: "Chilonzor tumani, 9-mavze",
    city: "Toshkent",
    rating: 4.5,
    reviewCount: 89,
    pricePerHour: 60000,
    images: [
      "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=800",
    ],
    amenities: ["Duş", "Kafe", "Chiroqlar"],
    size: "6x6",
    surface: "Sun'iy o't",
    isAvailableNow: false,
    workingHours: { open: "09:00", close: "22:00" },
    phone: "+998 91 234 56 78",
    lat: 41.2995,
    lng: 69.2401,
    ownerId: "owner-2",
  },
  {
    id: "field-3",
    name: "Mega Sport",
    address: "Mirzo Ulug'bek tumani",
    city: "Toshkent",
    rating: 4.9,
    reviewCount: 210,
    pricePerHour: 100000,
    images: [
      "https://images.unsplash.com/photo-1551958219-acbc595d3b58?w=800",
    ],
    amenities: ["Duş", "Kiyinish xonasi", "Tekin parking", "Chiroqlar", "Kafe", "Video monitoring"],
    size: "8x8",
    surface: "Sun'iy o't (premium)",
    isAvailableNow: true,
    workingHours: { open: "07:00", close: "23:00" },
    phone: "+998 93 345 67 89",
    lat: 41.3290,
    lng: 69.3120,
    ownerId: "owner-3",
  },
  {
    id: "field-4",
    name: "Victory Field",
    address: "Sergeli tumani",
    city: "Toshkent",
    rating: 4.3,
    reviewCount: 56,
    pricePerHour: 50000,
    images: [
      "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=800",
    ],
    amenities: ["Kiyinish xonasi", "Chiroqlar"],
    size: "6x6",
    surface: "Sun'iy o't",
    isAvailableNow: true,
    workingHours: { open: "10:00", close: "22:00" },
    phone: "+998 94 456 78 90",
    lat: 41.2456,
    lng: 69.2134,
    ownerId: "owner-4",
  },
];
