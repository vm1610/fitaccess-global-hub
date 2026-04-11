import { useEffect, useRef, useState } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Session } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../lib/supabase";

const ONBOARDING_KEY = "onboarding_complete";

/**
 * Root layout — manages session state and redirects between (auth), onboarding,
 * and (tabs) groups. Direct supabase.auth calls are intentional here: this is
 * the top-level navigation guard and runs before any hook-consuming screen is mounted.
 */
export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  // Track whether we've already done the onboarding check so it only runs once
  // per app session (after auth load resolves).
  const onboardingChecked = useRef(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inOnboarding = segments[0] === "onboarding";
    const inTabs = segments[0] === "(tabs)";

    if (!session && !inAuthGroup) {
      // Not logged in — send to login.
      onboardingChecked.current = false;
      router.replace("/(auth)/login");
      return;
    }

    if (session && inAuthGroup) {
      // Just logged in — will fall through to the onboarding check below
      // via the next render once segments update. Force it now:
      checkOnboarding();
      return;
    }

    if (session && !inAuthGroup && !inOnboarding && !inTabs) {
      // Logged in but on some unexpected route — check onboarding.
      checkOnboarding();
    }

    // First mount with a valid session and not yet in a settled route.
    if (session && !onboardingChecked.current && !inAuthGroup) {
      checkOnboarding();
    }
  }, [session, loading, segments, router]);

  async function checkOnboarding() {
    if (onboardingChecked.current) return;
    onboardingChecked.current = true;

    try {
      const value = await AsyncStorage.getItem(ONBOARDING_KEY);
      if (value === null) {
        router.replace("/onboarding");
      } else {
        router.replace("/(tabs)");
      }
    } catch {
      // If AsyncStorage fails, default to skipping onboarding.
      router.replace("/(tabs)");
    }
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
