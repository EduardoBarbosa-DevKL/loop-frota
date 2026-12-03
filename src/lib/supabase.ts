import "server-only";
import { createClient } from "@supabase/supabase-js";
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  throw new Error("Defina SUPABASE_URL e SUPABASE_SECRET_KEY no .env.local");
}
export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});
