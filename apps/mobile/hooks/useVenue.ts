import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Venue } from "../lib/database.types";

interface UseVenueState {
  venue: Venue | null;
  loading: boolean;
  error: string | null;
}

/**
 * Fetches a single venue by ID from Supabase.
 * Returns null venue while loading or if id is null.
 *
 * @example
 * const { venue, loading, error } = useVenue(id);
 */
export function useVenue(id: string | null): UseVenueState {
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setVenue(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchVenue() {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("venues")
        .select("*")
        .eq("id", id!)
        .single();

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message);
        setVenue(null);
      } else {
        setVenue(data);
      }

      setLoading(false);
    }

    fetchVenue();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { venue, loading, error };
}
