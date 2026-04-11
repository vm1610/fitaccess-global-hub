import { useEffect, useState, useCallback } from "react";
import { AppState } from "react-native";
import { supabase } from "../lib/supabase";
import type { Booking } from "../lib/database.types";

export interface BookingWithVenue extends Omit<Booking, "venue_id"> {
  id: string;
  status: string;
  booked_at: string | null;
  credits_used: number;
  venue_id: string;
  venue: { name: string; category: string; city: string } | null;
}

interface BookingsState {
  bookings: BookingWithVenue[];
  pendingBooking: BookingWithVenue | null;
  loading: boolean;
  error: string | null;
  cancelBooking: (bookingId: string) => Promise<{ error: string | null }>;
  refetch: () => void;
}

export function useBookings(userId: string | null): BookingsState {
  const [bookings, setBookings] = useState<BookingWithVenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchBookings() {
      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select("*, venue:venues(name, category, city)")
        .eq("user_id", userId!)
        .order("booked_at", { ascending: false })
        .limit(20);

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setBookings((data as BookingWithVenue[]) ?? []);
      }

      setLoading(false);
    }

    fetchBookings();

    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") fetchBookings();
    });

    return () => listener.remove();
  }, [userId, tick]);

  // Most recent booking that hasn't been checked in or cancelled yet
  const pendingBooking =
    bookings.find((b) => b.status === "confirmed") ?? null;

  async function cancelBooking(
    bookingId: string
  ): Promise<{ error: string | null }> {
    if (!userId) return { error: "Not logged in" };

    const { error: rpcError } = await supabase.rpc("cancel_booking", {
      p_user_id: userId,
      p_booking_id: bookingId,
    });

    if (rpcError) {
      const msg =
        rpcError.message === "already_checked_in"
          ? "You've already checked in — booking can't be cancelled."
          : rpcError.message === "already_cancelled"
          ? "This booking was already cancelled."
          : "Could not cancel booking. Please try again.";
      return { error: msg };
    }

    refetch();
    return { error: null };
  }

  return { bookings, pendingBooking, loading, error, cancelBooking, refetch };
}
