import React, { useState, useEffect, useRef } from "react";
import { CheckCircle, XCircle, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  credits_remaining?: number;
  message?: string;
}

interface Venue {
  id: string;
  name: string;
  city: string;
}

const Scanner: React.FC = () => {
  const [token, setToken] = useState("");
  const [venueId, setVenueId] = useState("");
  const [venues, setVenues] = useState<Venue[]>([]);
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [result, setResult] = useState<ValidateResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch active venues from Supabase
  useEffect(() => {
    const fetchVenues = async () => {
      const { data, error } = await supabase
        .from("venues")
        .select("id, name, city")
        .eq("is_active", true)
        .order("name");

      if (!error && data) {
        setVenues(data as Venue[]);
        if (data.length > 0 && !venueId) {
          setVenueId(data[0].id);
        }
      }
    };
    fetchVenues();
  }, []);

  // Auto-reset after 5 seconds on success/error
  useEffect(() => {
    if (scanState === "success" || scanState === "error") {
      resetTimerRef.current = setTimeout(() => {
        setScanState("idle");
        setResult(null);
        setToken("");
        inputRef.current?.focus();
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
        setScanState("error");
        setResult({ success: false, message: error.message || "Validation failed" });
        return;
      }

      if (data && data.success) {
        setScanState("success");
        setResult(data as ValidateResult);
      } else {
        setScanState("error");
        setResult({
          success: false,
          message: (data as ValidateResult)?.message || "Access denied",
        });
      }
    } catch (err) {
      setScanState("error");
      setResult({
        success: false,
        message: err instanceof Error ? err.message : "An unexpected error occurred",
      });
    }
  };

  const handleManualReset = () => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    setScanState("idle");
    setResult(null);
    setToken("");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-8"
      style={{ backgroundColor: "#0f172a" }}
    >
      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-3 mb-2">
          <QrCode className="h-8 w-8 text-indigo-400" />
          <h1 className="text-4xl font-bold text-white">Check-In Scanner</h1>
        </div>
        <p className="text-slate-400 text-lg">Scan or enter a member QR token to verify access</p>
      </div>

      {/* Idle / Input state */}
      {(scanState === "idle" || scanState === "loading") && (
        <div
          className="w-full max-w-lg rounded-2xl p-8 shadow-2xl"
          style={{ backgroundColor: "#1e293b" }}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Venue selector */}
            <div className="flex flex-col gap-2">
              <Label className="text-slate-300 text-sm font-medium uppercase tracking-wider">
                Venue
              </Label>
              <Select value={venueId} onValueChange={setVenueId} disabled={scanState === "loading"}>
                <SelectTrigger
                  className="bg-slate-800 border-slate-600 text-white text-base h-12"
                >
                  <SelectValue placeholder="Select your venue…" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-600">
                  {venues.length === 0 && (
                    <SelectItem value="loading" disabled>
                      Loading venues…
                    </SelectItem>
                  )}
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

            {/* Token input */}
            <div className="flex flex-col gap-2">
              <Label className="text-slate-300 text-sm font-medium uppercase tracking-wider">
                QR Token
              </Label>
              <Input
                ref={inputRef}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste or type the member token…"
                autoFocus
                autoComplete="off"
                disabled={scanState === "loading"}
                className="bg-slate-800 border-slate-600 text-white text-base h-12 placeholder:text-slate-500"
              />
            </div>

            <Button
              type="submit"
              disabled={!token.trim() || !venueId || scanState === "loading"}
              className="h-14 text-lg font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
            >
              {scanState === "loading" ? "Verifying…" : "Verify Access"}
            </Button>
          </form>
        </div>
      )}

      {/* Success state */}
      {scanState === "success" && result && (
        <div
          className="w-full max-w-lg rounded-2xl p-10 shadow-2xl text-center border border-green-500/30"
          style={{ backgroundColor: "#052e16" }}
        >
          <CheckCircle className="h-24 w-24 text-green-400 mx-auto mb-6" strokeWidth={1.5} />
          <h2 className="text-4xl font-bold text-green-400 mb-2">ACCESS GRANTED</h2>
          <p className="text-green-200 text-xl font-medium mb-6">
            {result.user_name ?? "Member"}
          </p>
          <div className="flex flex-col gap-2 text-left bg-green-950/40 rounded-xl p-4 mb-8">
            {result.plan_name && (
              <div className="flex justify-between text-base">
                <span className="text-slate-400">Plan</span>
                <span className="text-white font-medium">{result.plan_name}</span>
              </div>
            )}
            {result.credits_remaining !== undefined && (
              <div className="flex justify-between text-base">
                <span className="text-slate-400">Credits remaining</span>
                <span className="text-white font-medium">{result.credits_remaining}</span>
              </div>
            )}
          </div>
          <p className="text-slate-500 text-sm">Resetting in 5 seconds…</p>
          <Button
            variant="outline"
            className="mt-4 border-green-700 text-green-400 hover:bg-green-900/30"
            onClick={handleManualReset}
          >
            Scan Next
          </Button>
        </div>
      )}

      {/* Error state */}
      {scanState === "error" && result && (
        <div
          className="w-full max-w-lg rounded-2xl p-10 shadow-2xl text-center border border-red-500/30"
          style={{ backgroundColor: "#2d0a0a" }}
        >
          <XCircle className="h-24 w-24 text-red-400 mx-auto mb-6" strokeWidth={1.5} />
          <h2 className="text-4xl font-bold text-red-400 mb-2">ACCESS DENIED</h2>
          <p className="text-red-200 text-lg mb-8">
            {result.message ?? "Token is invalid or expired"}
          </p>
          <p className="text-slate-500 text-sm">Resetting in 5 seconds…</p>
          <Button
            variant="outline"
            className="mt-4 border-red-700 text-red-400 hover:bg-red-900/30"
            onClick={handleManualReset}
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
};

export default Scanner;
