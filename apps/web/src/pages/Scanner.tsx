import React, { useState, useEffect, useRef } from "react";
import { QrCode, Scan, CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

type ScanState = "idle" | "loading" | "success" | "error";

interface ValidateResult {
  success: boolean;
  user_name?: string;
  plan_name?: string;
  credits_remaining?: number | null;
  was_prebooked?: boolean;
  message?: string;
}

interface Venue {
  id: string;
  name: string;
  city: string;
}

// CSS keyframes injected once
const KEYFRAMES = `
@keyframes fa-scale-in {
  from { transform: scale(0.4); opacity: 0; }
  to   { transform: scale(1);   opacity: 1; }
}
@keyframes fa-pulse-ring {
  0%   { transform: scale(0.9); opacity: 0.7; }
  50%  { transform: scale(1.15); opacity: 0.2; }
  100% { transform: scale(0.9); opacity: 0.7; }
}
@keyframes fa-fade-up {
  from { transform: translateY(12px); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}
`;

let injected = false;
function injectKeyframes() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  const s = document.createElement("style");
  s.textContent = KEYFRAMES;
  document.head.appendChild(s);
}

const Scanner: React.FC = () => {
  const [token, setToken] = useState("");
  const [venueId, setVenueId] = useState("");
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venuesLoaded, setVenuesLoaded] = useState(false);
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [result, setResult] = useState<ValidateResult | null>(null);
  const [lastResult, setLastResult] = useState<ValidateResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  injectKeyframes();

  // Fetch active venues from Supabase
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
        if (linked.length > 0 && !venueId) {
          setVenueId(linked[0].id);
        }
      }
      setVenuesLoaded(true);
    };
    fetchVenues();
  }, []);

  // Auto-reset after 5 seconds on success/error
  useEffect(() => {
    if (scanState === "success" || scanState === "error") {
      resetTimerRef.current = setTimeout(() => {
        setScanState("idle");
        setToken("");
        setTimeout(() => inputRef.current?.focus(), 50);
      }, 5000);
    }
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, [scanState]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!token.trim() || !venueId) return;

    setScanState("loading");
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("validate-qr", {
        body: { token: token.trim(), venue_id: venueId },
      });

      if (error) {
        const r: ValidateResult = { success: false, message: error.message || "Validation failed" };
        setScanState("error");
        setResult(r);
        setLastResult(r);
        return;
      }

      if (data && data.success) {
        const r = data as ValidateResult;
        setScanState("success");
        setResult(r);
        setLastResult(r);
      } else {
        const r: ValidateResult = {
          success: false,
          message: (data as ValidateResult)?.message || "Access denied",
        };
        setScanState("error");
        setResult(r);
        setLastResult(r);
      }
    } catch (err) {
      const r: ValidateResult = {
        success: false,
        message: err instanceof Error ? err.message : "An unexpected error occurred",
      };
      setScanState("error");
      setResult(r);
      setLastResult(r);
    }
  };

  const handleManualReset = () => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    setScanState("idle");
    setResult(null);
    setToken("");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const selectedVenue = venues.find((v) => v.id === venueId);

  // ─── SUCCESS full-screen ─────────────────────────────────────────────────
  if (scanState === "success" && result) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center p-8"
        style={{ backgroundColor: "#022c1e" }}
      >
        {/* Animated checkmark */}
        <div className="relative flex items-center justify-center mb-8">
          {/* Pulse ring */}
          <div
            className="absolute w-48 h-48 rounded-full border-2 border-emerald-400/30"
            style={{ animation: "fa-pulse-ring 2s ease-in-out infinite" }}
          />
          <div
            className="w-36 h-36 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "rgba(52,211,153,0.15)",
              animation: "fa-scale-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
            }}
          >
            <CheckCircle2
              className="w-20 h-20"
              style={{ color: "#34d399" }}
              strokeWidth={1.5}
            />
          </div>
        </div>

        {/* ACCESS GRANTED */}
        <div
          className="text-center mb-8"
          style={{ animation: "fa-fade-up 0.4s ease 0.2s both" }}
        >
          <p
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: "#6ee7b7" }}
          >
            Access Granted
          </p>
          <h2
            className="font-bold text-white mb-1"
            style={{ fontSize: "clamp(2rem, 6vw, 3.5rem)", lineHeight: 1.1 }}
          >
            {result.user_name ?? "Member"}
          </h2>
        </div>

        {/* Info row */}
        {(result.plan_name || result.credits_remaining !== undefined) && (
          <div
            className="flex items-center gap-6 mb-10 px-8 py-4 rounded-2xl border"
            style={{
              backgroundColor: "rgba(52,211,153,0.07)",
              borderColor: "rgba(52,211,153,0.2)",
              animation: "fa-fade-up 0.4s ease 0.35s both",
            }}
          >
            {result.plan_name && (
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#6ee7b7" }}>
                  Plan
                </p>
                <p className="text-base font-bold text-white">{result.plan_name}</p>
              </div>
            )}
            {result.plan_name && result.credits_remaining !== undefined && (
              <div className="w-px h-10 self-stretch" style={{ backgroundColor: "rgba(52,211,153,0.2)" }} />
            )}
            {result.credits_remaining !== undefined && (
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#6ee7b7" }}>
                  Credits Left
                </p>
                <p className="text-base font-bold text-white">{result.credits_remaining ?? "Unlimited"}</p>
              </div>
            )}
          </div>
        )}

        {/* Countdown hint */}
        <p
          className="text-xs mb-5"
          style={{
            color: "#6ee7b7",
            opacity: 0.5,
            animation: "fa-fade-up 0.4s ease 0.45s both",
          }}
        >
          Auto-resetting in 5 seconds…
        </p>

        {/* CTA button */}
        <button
          onClick={handleManualReset}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-150 border"
          style={{
            color: "#34d399",
            borderColor: "rgba(52,211,153,0.35)",
            backgroundColor: "rgba(52,211,153,0.08)",
            animation: "fa-fade-up 0.4s ease 0.5s both",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor =
              "rgba(52,211,153,0.16)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor =
              "rgba(52,211,153,0.08)";
          }}
        >
          Scan Next Member
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // ─── ERROR full-screen ───────────────────────────────────────────────────
  if (scanState === "error" && result) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center p-8"
        style={{ backgroundColor: "#1a0608" }}
      >
        {/* Animated X */}
        <div className="relative flex items-center justify-center mb-8">
          <div
            className="absolute w-48 h-48 rounded-full border-2 border-red-400/20"
            style={{ animation: "fa-pulse-ring 2s ease-in-out infinite" }}
          />
          <div
            className="w-36 h-36 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "rgba(239,68,68,0.12)",
              animation: "fa-scale-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
            }}
          >
            <XCircle
              className="w-20 h-20"
              style={{ color: "#f87171" }}
              strokeWidth={1.5}
            />
          </div>
        </div>

        {/* ACCESS DENIED */}
        <div
          className="text-center mb-8"
          style={{ animation: "fa-fade-up 0.4s ease 0.2s both" }}
        >
          <p
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: "#fca5a5" }}
          >
            Access Denied
          </p>
          <h2
            className="font-bold text-white mb-3"
            style={{ fontSize: "clamp(1.5rem, 4vw, 2.5rem)", lineHeight: 1.2 }}
          >
            {result.message ?? "Token is invalid or expired"}
          </h2>
        </div>

        <p
          className="text-xs mb-5"
          style={{
            color: "#fca5a5",
            opacity: 0.5,
            animation: "fa-fade-up 0.4s ease 0.35s both",
          }}
        >
          Auto-resetting in 5 seconds…
        </p>

        <button
          onClick={handleManualReset}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-150 border"
          style={{
            color: "#f87171",
            borderColor: "rgba(239,68,68,0.35)",
            backgroundColor: "rgba(239,68,68,0.08)",
            animation: "fa-fade-up 0.4s ease 0.4s both",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor =
              "rgba(239,68,68,0.16)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor =
              "rgba(239,68,68,0.08)";
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  // ─── IDLE / LOADING state ────────────────────────────────────────────────
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-8"
      style={{ backgroundColor: "#0a0f1e" }}
    >
      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: "rgba(99,102,241,0.15)" }}
          >
            <QrCode className="h-5 w-5" style={{ color: "#818cf8" }} />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">
            FitAccess
          </span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Check-In Scanner</h1>
        {selectedVenue && (
          <p className="text-base font-medium" style={{ color: "#6366f1" }}>
            {selectedVenue.name}
            {selectedVenue.city ? ` · ${selectedVenue.city}` : ""}
          </p>
        )}
      </div>

      {/* Card */}
      <div
        className="w-full max-w-md rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: "#0f172a",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-6">
          {/* Venue selector */}
          <div className="flex flex-col gap-2">
            <label
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#475569" }}
            >
              Venue
            </label>
            <Select
              value={venueId}
              onValueChange={setVenueId}
              disabled={scanState === "loading"}
            >
              <SelectTrigger
                className="h-11 text-sm border text-white"
                style={{
                  backgroundColor: "#1e293b",
                  borderColor: "rgba(255,255,255,0.07)",
                }}
              >
                <SelectValue placeholder="Select your venue…" />
              </SelectTrigger>
              <SelectContent
                style={{
                  backgroundColor: "#1e293b",
                  borderColor: "rgba(255,255,255,0.08)",
                }}
              >
                {venues.length === 0 && (
                  <SelectItem value="loading" disabled>
                    {venuesLoaded ? "No venues linked to this account" : "Loading venues…"}
                  </SelectItem>
                )}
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

          {/* QR Token input */}
          <div className="flex flex-col gap-2">
            <label
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#475569" }}
            >
              QR Token
            </label>
            <div className="relative">
              <Scan
                className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 pointer-events-none"
                style={{ color: "#334155" }}
              />
              <input
                ref={inputRef}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste or type member token…"
                autoFocus
                autoComplete="off"
                disabled={scanState === "loading"}
                className="w-full h-14 rounded-xl pl-12 pr-5 text-base text-white placeholder:text-slate-700 border transition-all duration-150 focus:outline-none disabled:opacity-50"
                style={{
                  backgroundColor: "#1e293b",
                  borderColor: "rgba(255,255,255,0.07)",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(99,102,241,0.6)";
                  e.currentTarget.style.boxShadow =
                    "0 0 0 3px rgba(99,102,241,0.1)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!token.trim() || !venueId || scanState === "loading"}
            className="w-full rounded-xl font-semibold text-base text-white flex items-center justify-center gap-2.5 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              height: 56,
              backgroundColor: "#6366f1",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLButtonElement;
              if (!el.disabled) el.style.backgroundColor = "#4f46e5";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                "#6366f1";
            }}
          >
            {scanState === "loading" ? (
              <>
                <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Verifying…
              </>
            ) : (
              <>
                <QrCode className="h-5 w-5" />
                Verify Access
              </>
            )}
          </button>
        </form>

        {/* Last scanned info */}
        {lastResult && (
          <div
            className="px-8 pb-6 -mt-2"
          >
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-xl border"
              style={{
                backgroundColor: "rgba(255,255,255,0.02)",
                borderColor: "rgba(255,255,255,0.05)",
              }}
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: lastResult.success ? "#34d399" : "#f87171",
                }}
              />
              <p className="text-xs" style={{ color: "#475569" }}>
                Last scan:{" "}
                <span
                  className="font-medium"
                  style={{ color: lastResult.success ? "#34d399" : "#f87171" }}
                >
                  {lastResult.success
                    ? lastResult.user_name ?? "Access granted"
                    : lastResult.message ?? "Access denied"}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Scanner;
