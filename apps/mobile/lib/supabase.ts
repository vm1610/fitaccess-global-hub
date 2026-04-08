import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Database } from "./database.types";

const SUPABASE_URL = "https://lskjnvjnipvpkfyffwsh.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxza2pudmpuaXB2cGtmeWZmd3NoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE0ODQ1NjEsImV4cCI6MjA2NzA2MDU2MX0.iFUaxxKv7D6FiKl-Eee1ZdtueW3dRcZwf4aXo_EG7mU";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
