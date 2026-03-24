export type BookingStatus = "confirmed" | "pending" | "cancelled" | "completed";

export interface Booking {
  id: string;
  fieldId: string;
  fieldName: string;
  fieldAddress: string;
  fieldImage: string;
  date: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  pricePerHour: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  paymentMethod: string;
  fieldPhone?: string;
}

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: "booking-1",
    fieldId: "field-1",
    fieldName: "GoBron Arena",
    fieldAddress: "Yunusobod tumani, 7-mavze",
    fieldImage: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=400",
    date: "2026-04-16",
    dateLabel: "16 Aprel, Payshanba",
    startTime: "18:00",
    endTime: "19:00",
    pricePerHour: 80000,
    totalPrice: 80000,
    status: "confirmed",
    bookedAt: "2026-04-14T10:23:00",
    paymentMethod: "naqd",
    fieldPhone: "+998 90 123 45 67",
  },
  {
    id: "booking-2",
    fieldId: "field-3",
    fieldName: "Mega Sport",
    fieldAddress: "Mirzo Ulug'bek tumani",
    fieldImage: "https://images.unsplash.com/photo-1551958219-acbc595d3b58?w=400",
    date: "2026-04-17",
    dateLabel: "17 Aprel, Juma",
    startTime: "14:00",
    endTime: "16:00",
    pricePerHour: 100000,
    totalPrice: 200000,
    status: "pending",
    bookedAt: "2026-04-15T14:05:00",
    paymentMethod: "naqd",
    fieldPhone: "+998 93 345 67 89",
  },
  {
    id: "booking-3",
    fieldId: "field-2",
    fieldName: "Sport Life",
    fieldAddress: "Chilonzor tumani, 9-mavze",
    fieldImage: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=400",
    date: "2026-04-10",
    dateLabel: "10 Aprel, Payshanba",
    startTime: "10:00",
    endTime: "11:00",
    pricePerHour: 60000,
    totalPrice: 60000,
    status: "completed",
    bookedAt: "2026-04-09T09:10:00",
    paymentMethod: "naqd",
    fieldPhone: "+998 91 234 56 78",
  },
  {
    id: "booking-4",
    fieldId: "field-4",
    fieldName: "Victory Field",
    fieldAddress: "Sergeli tumani",
    fieldImage: "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=400",
    date: "2026-04-08",
    dateLabel: "8 Aprel, Chorshanba",
    startTime: "20:00",
    endTime: "21:00",
    pricePerHour: 50000,
    totalPrice: 50000,
    status: "cancelled",
    bookedAt: "2026-04-07T18:30:00",
    paymentMethod: "naqd",
    fieldPhone: "+998 94 456 78 90",
  },
];
