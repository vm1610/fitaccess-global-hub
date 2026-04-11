import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Database } from "./database.types";

const SUPABASE_URL = "https://iyaqxfomappdlngrlxiz.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5YXF4Zm9tYXBwZGxuZ3JseGl6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2NjEwNjAsImV4cCI6MjA5MTIzNzA2MH0.rfjvoFe5sfJX8M3xGsre24sQwX9Fabm0zxLap0Ofkzw";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
