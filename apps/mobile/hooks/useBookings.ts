import { useEffect, useState } from "react";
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
  loading: boolean;
  error: string | null;
}

/**
 * Returns a user's bookings (most recent first) with venue info joined.
 *
 * @example
 * const { bookings, loading } = useBookings(user.id);
 */
export function useBookings(userId: string | null): BookingsState {
  const [bookings, setBookings] = useState<BookingWithVenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
  }, [userId]);

  return { bookings, loading, error };
}
