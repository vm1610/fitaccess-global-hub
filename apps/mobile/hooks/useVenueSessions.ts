import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export interface VenueSession {
  id: string;
  venue_id: string;
  class_name: string;
  day_of_week: number;   // 0=Sun … 6=Sat
  start_time: string;    // "HH:MM:SS"
  duration_minutes: number;
  instructor: string | null;
  max_spots: number;
}

export interface UpcomingSession extends VenueSession {
  date: Date;            // next occurrence
  dateLabel: string;     // "Today", "Tomorrow", "Mon Jun 9"
  timeLabel: string;     // "7:00 AM"
  spotsLabel: string;    // "18 spots"
}

/** Categories that have scheduled sessions vs drop-in. */
export const CLASS_CATEGORIES = new Set([
  "yoga", "spin", "pilates", "hiit", "mma", "climbing",
]);

/** Haversine distance in km. */
export function distanceKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Human-readable distance string. */
export function formatDistance(km: number): string {
  if (km < 0.15) return "Here";
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function nextOccurrence(dayOfWeek: number, timeStr: string): Date {
  const [h, m] = timeStr.split(":").map(Number);
  const now = new Date();
  const result = new Date(now);
  result.setHours(h, m, 0, 0);

  const todayDay = now.getDay();
  let daysAhead = dayOfWeek - todayDay;
  if (daysAhead < 0) daysAhead += 7;
  // If same day but already past, push to next week
  if (daysAhead === 0 && result <= now) daysAhead = 7;

  result.setDate(now.getDate() + daysAhead);
  return result;
}

function dateLabel(date: Date): string {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dateMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diff = Math.round((dateMidnight.getTime() - todayMidnight.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function timeLabel(timeStr: string): string {
  const [h, m] = timeStr.split(":").map(Number);
  const suffix = h < 12 ? "AM" : "PM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface State {
  sessions: UpcomingSession[];
  loading: boolean;
}

export function useVenueSessions(venueId: string | null): State {
  const [sessions, setSessions] = useState<UpcomingSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!venueId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetch() {
      setLoading(true);

      const { data, error } = await supabase
        .from("venue_sessions")
        .select("*")
        .eq("venue_id", venueId!)
        .eq("is_active", true)
        .order("day_of_week")
        .order("start_time");

      if (cancelled) return;

      if (error || !data) {
        setSessions([]);
        setLoading(false);
        return;
      }

      // Generate next occurrence for each recurring entry
      const upcoming: UpcomingSession[] = (data as VenueSession[]).map((s) => {
        const date = nextOccurrence(s.day_of_week, s.start_time);
        return {
          ...s,
          date,
          dateLabel: dateLabel(date),
          timeLabel: timeLabel(s.start_time),
          spotsLabel: `${s.max_spots} spots`,
        };
      });

      // Sort chronologically, show next 8
      upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());
      setSessions(upcoming.slice(0, 8));
      setLoading(false);
    }

    fetch();
    return () => { cancelled = true; };
  }, [venueId]);

  return { sessions, loading };
}
