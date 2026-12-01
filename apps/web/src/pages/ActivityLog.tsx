import React, { useState, useEffect, useMemo } from "react";
import { Users, TrendingUp, Calendar, Database, Clock, AlertCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

interface Venue {
  id: string;
  name: string;
  city: string;
}

interface BookingRow {
  id: string;
  status: string;
  credits_used: number;
  booked_at: string;
  checked_in_at: string | null;
  profiles: { full_name: string | null } | null;
}

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const isSameWeek = (d: Date, now: Date) => {
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  return d >= weekStart;
};

const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

// Skeleton row
const SkeletonRow: React.FC = () => (
  <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
    {[60, 48, 40, 36, 32].map((w, i) => (
      <td key={i} className="px-6 py-4">
        <div
          className="h-3.5 rounded-full animate-pulse"
          style={{
            width: `${w}%`,
            backgroundColor: "rgba(255,255,255,0.06)",
          }}
        />
      </td>
    ))}
  </tr>
);

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  accent?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent }) => (
  <div
    className="rounded-xl p-5 border flex items-start gap-4"
    style={{
      backgroundColor: "#0f172a",
      borderColor: "rgba(255,255,255,0.05)",
    }}
  >
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: accent ?? "rgba(99,102,241,0.12)" }}
    >
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-white leading-none mb-1">{value}</p>
      <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#64748b" }}>
        {label}
      </p>
    </div>
  </div>
);

const ActivityLog: React.FC = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venueId, setVenueId] = useState("");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch venues
  useEffect(() => {
    const fetchVenues = async () => {
      // Only the venues this partner account is linked to (venue_partners).
      const { data, error } = await supabase
        .from("venue_partners")
        .select("venues(id, name, city)");

      if (!error && data) {
        const linked = (data as unknown as { venues: Venue | null }[])
          .map((row) => row.venues)
          .filter((v): v is Venue => v !== null)
          .sort((a, b) => a.name.localeCompare(b.name));
        setVenues(linked);
        if (linked.length > 0) {
          setVenueId(linked[0].id);
        }
      }
    };
    fetchVenues();
  }, []);

  // Fetch bookings when venue changes
  useEffect(() => {
    if (!venueId) return;

    const fetchBookings = async () => {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("bookings")
        .select("id, status, credits_used, booked_at, checked_in_at, profiles(full_name)")
        .eq("venue_id", venueId)
        .order("booked_at", { ascending: false })
        .limit(50);

      if (error) {
        setError(error.message);
      } else {
        setBookings((data ?? []) as BookingRow[]);
      }
      setLoading(false);
    };

    fetchBookings();
  }, [venueId]);

  // Derive stats from booking data
  const stats = useMemo(() => {
    const now = new Date();
    let today = 0;
    let thisWeek = 0;
    let thisMonth = 0;
    const total = bookings.length;

    for (const b of bookings) {
      const d = new Date(b.booked_at);
      if (isSameDay(d, now)) today++;
      if (isSameWeek(d, now)) thisWeek++;
      if (isSameMonth(d, now)) thisMonth++;
    }

    return { today, thisWeek, thisMonth, total };
  }, [bookings]);

  const selectedVenue = venues.find((v) => v.id === venueId);

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: "#0a0f1e" }}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Activity Log</h1>
        <p className="text-sm" style={{ color: "#64748b" }}>
          Recent check-ins at your venue
        </p>
      </div>

      {/* Venue selector */}
      <div className="mb-7 max-w-xs">
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2"
          style={{ color: "#475569" }}
        >
          Venue
        </p>
        <Select value={venueId} onValueChange={setVenueId}>
          <SelectTrigger
            className="h-10 text-sm border text-white"
            style={{
              backgroundColor: "#0f172a",
              borderColor: "rgba(255,255,255,0.08)",
            }}
          >
            <SelectValue placeholder="Select a venue…" />
          </SelectTrigger>
          <SelectContent
            style={{ backgroundColor: "#1e293b", borderColor: "rgba(255,255,255,0.08)" }}
          >
            {venues.map((v) => (
              <SelectItem
                key={v.id}
                value={v.id}
                className="text-white focus:bg-slate-700 focus:text-white"
              >
                {v.name} — {v.city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats row */}
      {!loading && !error && bookings.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Today"
            value={stats.today}
            icon={<Clock className="w-5 h-5" style={{ color: "#818cf8" }} />}
          />
          <StatCard
            label="This Week"
            value={stats.thisWeek}
            icon={<TrendingUp className="w-5 h-5" style={{ color: "#34d399" }} />}
            accent="rgba(52,211,153,0.12)"
          />
          <StatCard
            label="This Month"
            value={stats.thisMonth}
            icon={<Calendar className="w-5 h-5" style={{ color: "#f59e0b" }} />}
            accent="rgba(245,158,11,0.12)"
          />
          <StatCard
            label="Total"
            value={stats.total}
            icon={<Database className="w-5 h-5" style={{ color: "#94a3b8" }} />}
            accent="rgba(148,163,184,0.10)"
          />
        </div>
      )}

      {/* Table card */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{
          backgroundColor: "#0f172a",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        {/* Loading skeleton */}
        {loading && (
          <table className="w-full text-sm">
            <thead>
              <tr
                className="border-b"
                style={{ borderColor: "rgba(255,255,255,0.05)" }}
              >
                {["Member", "Plan", "Credits Used", "Date / Time", "Status"].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "#475569" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </tbody>
          </table>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <AlertCircle className="w-10 h-10" style={{ color: "#f87171" }} />
            <p className="text-sm font-medium" style={{ color: "#f87171" }}>
              {error}
            </p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && bookings.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "rgba(99,102,241,0.1)" }}
            >
              <Users className="w-8 h-8" style={{ color: "#6366f1" }} />
            </div>
            <div className="text-center">
              <p className="text-base font-semibold text-white mb-1">
                No check-ins yet
              </p>
              <p className="text-sm" style={{ color: "#64748b" }}>
                Share the app with your members to get started!
              </p>
            </div>
          </div>
        )}

        {/* Data table */}
        {!loading && !error && bookings.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr
                className="border-b"
                style={{ borderColor: "rgba(255,255,255,0.05)" }}
              >
                {["Member", "Plan", "Credits Used", "Date / Time", "Status"].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "#475569" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking, idx) => (
                <tr
                  key={booking.id}
                  className="border-b transition-colors"
                  style={{
                    borderColor:
                      idx === bookings.length - 1
                        ? "transparent"
                        : "rgba(255,255,255,0.04)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.backgroundColor =
                      "rgba(255,255,255,0.02)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.backgroundColor =
                      "transparent";
                  }}
                >
                  {/* Member */}
                  <td className="px-6 py-4">
                    <span className="font-medium text-white">
                      {booking.profiles?.full_name ?? (
                        <span className="italic" style={{ color: "#475569" }}>
                          Unknown
                        </span>
                      )}
                    </span>
                  </td>

                  {/* Plan — not in data, show dash */}
                  <td className="px-6 py-4" style={{ color: "#64748b" }}>
                    —
                  </td>

                  {/* Credits Used */}
                  <td className="px-6 py-4">
                    <span
                      className="font-mono text-sm"
                      style={{ color: "#94a3b8" }}
                    >
                      {booking.credits_used}
                    </span>
                  </td>

                  {/* Date / Time */}
                  <td className="px-6 py-4 text-sm" style={{ color: "#64748b" }}>
                    {formatDateTime(booking.booked_at)}
                  </td>

                  {/* Status — always show as Checked In (green) per spec */}
                  <td className="px-6 py-4">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: "rgba(52,211,153,0.12)",
                        color: "#34d399",
                      }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      Checked In
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer note */}
      {!loading && !error && bookings.length > 0 && (
        <p
          className="text-xs mt-3 text-right"
          style={{ color: "#334155" }}
        >
          Showing up to 50 most recent bookings
          {selectedVenue ? ` · ${selectedVenue.name}` : ""}
        </p>
      )}
    </div>
  );
};

export default ActivityLog;
