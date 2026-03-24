import { create } from "zustand";
import { Booking, MOCK_BOOKINGS } from "@/src/mock/bookings";

interface BookingState {
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
  cancelBooking: (id: string) => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  bookings: [...MOCK_BOOKINGS],
  addBooking: (booking) =>
    set((state) => ({ bookings: [booking, ...state.bookings] })),
  cancelBooking: (id) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, status: "cancelled" as const } : b
      ),
    })),
}));
