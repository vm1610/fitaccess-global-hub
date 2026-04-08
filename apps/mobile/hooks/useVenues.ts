import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Venue } from "../lib/database.types";
import type { VenueCategoryId } from "../constants";

interface UseVenuesOptions {
  category?: VenueCategoryId;
  city?: string;
  search?: string;
  limit?: number;
  /** User's current latitude — reserved for proximity sorting in a future sprint. */
  lat?: number;
  /** User's current longitude — reserved for proximity sorting in a future sprint. */
  lng?: number;
}

interface VenuesState {
  venues: Venue[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Fetches venues from Supabase with optional filtering.
 * Falls back to empty array on error — never crashes the screen.
 *
 * @example
 * const { venues, loading } = useVenues({ category: "climbing", city: "New York" });
 */
export function useVenues(options: UseVenuesOptions = {}): VenuesState {
  const { category, city, search, limit = 50 } = options;
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchVenues() {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("venues")
        .select("*")
        .eq("is_active", true)
        .order("rating", { ascending: false })
        .limit(limit);

      if (category && category !== "all") {
        query = query.eq("category", category);
      }

      if (city) {
        query = query.ilike("city", `%${city}%`);
      }

      if (search) {
        query = query.or(
          `name.ilike.%${search}%,city.ilike.%${search}%,category.ilike.%${search}%`
        );
      }

      const { data, error: fetchError } = await query;

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message);
        setVenues([]);
      } else {
        setVenues(data ?? []);
      }

      setLoading(false);
    }

    fetchVenues();

    return () => {
      cancelled = true;
    };
  }, [category, city, search, limit, tick]);

  return {
    venues,
    loading,
    error,
    refetch: () => setTick((t) => t + 1),
  };
}
