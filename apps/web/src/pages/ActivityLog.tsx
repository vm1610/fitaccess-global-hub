import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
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

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-blue-900/50 text-blue-300 border-blue-700",
  checked_in: "bg-green-900/50 text-green-300 border-green-700",
  cancelled: "bg-red-900/50 text-red-300 border-red-700",
  pending: "bg-yellow-900/50 text-yellow-300 border-yellow-700",
};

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

const ActivityLog: React.FC = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venueId, setVenueId] = useState("");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch venues
  useEffect(() => {
    const fetchVenues = async () => {
      const { data, error } = await supabase
        .from("venues")
        .select("id, name, city")
        .eq("is_active", true)
        .order("name");

      if (!error && data) {
        setVenues(data as Venue[]);
        if (data.length > 0) {
          setVenueId(data[0].id);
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

  return (
    <div
      className="min-h-screen p-8"
      style={{ backgroundColor: "#0f172a" }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Clock className="h-7 w-7 text-indigo-400" />
        <div>
          <h1 className="text-3xl font-bold text-white">Activity Log</h1>
          <p className="text-slate-400 text-sm mt-0.5">Recent check-ins at your venue</p>
        </div>
      </div>

      {/* Venue selector */}
      <div className="mb-6 max-w-sm">
        <Label className="text-slate-300 text-sm font-medium uppercase tracking-wider mb-2 block">
          Venue
        </Label>
        <Select value={venueId} onValueChange={setVenueId}>
          <SelectTrigger className="bg-slate-800 border-slate-600 text-white h-11">
            <SelectValue placeholder="Select a venue…" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600">
            {venues.map((v) => (
              <SelectItem
                key={v.id}
                value={v.id}
                className="text-white hover:bg-slate-700 focus:bg-slate-700"
              >
                {v.name} — {v.city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden border border-slate-700"
        style={{ backgroundColor: "#1e293b" }}
      >
        {loading && (
          <div className="py-16 text-center text-slate-400">Loading…</div>
        )}
        {error && (
          <div className="py-16 text-center text-red-400">Error: {error}</div>
        )}
        {!loading && !error && bookings.length === 0 && (
          <div className="py-16 text-center text-slate-500">
            No bookings found for this venue.
          </div>
        )}
        {!loading && !error && bookings.length > 0 && (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-left">
                <th className="px-6 py-4 text-slate-400 font-medium uppercase tracking-wider text-xs">
                  Member Name
                </th>
                <th className="px-6 py-4 text-slate-400 font-medium uppercase tracking-wider text-xs">
                  Status
                </th>
                <th className="px-6 py-4 text-slate-400 font-medium uppercase tracking-wider text-xs">
                  Date / Time
                </th>
                <th className="px-6 py-4 text-slate-400 font-medium uppercase tracking-wider text-xs text-right">
                  Credits Used
                </th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking, idx) => (
                <tr
                  key={booking.id}
                  className={`border-b border-slate-700/50 transition-colors hover:bg-slate-700/30 ${
                    idx === bookings.length - 1 ? "border-b-0" : ""
                  }`}
                >
                  <td className="px-6 py-4 text-white font-medium">
                    {booking.profiles?.full_name ?? (
                      <span className="text-slate-500 italic">Unknown</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        STATUS_COLORS[booking.status] ?? "bg-slate-800 text-slate-300 border-slate-600"
                      }`}
                    >
                      {booking.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    {formatDateTime(booking.booked_at)}
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-right font-mono">
                    {booking.credits_used}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && !error && bookings.length > 0 && (
        <p className="text-slate-600 text-xs mt-3 text-right">
          Showing up to 50 most recent bookings
        </p>
      )}
    </div>
  );
};

export default ActivityLog;
