import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "../supabase-config.js";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storageKey: "sb-desk-admin-auth",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export function isAdmin(user) {
  return user?.app_metadata?.platform_role === "admin";
}

export async function requireAdmin() {
  const { data } = await supabase.auth.getSession();
  if (!isAdmin(data.session?.user)) {
    location.replace("index.html");
    return null;
  }
  return data.session.user;
}

export function dbMessage(error) {
  const text = `${error?.message || ""} ${error?.code || ""}`;
  if (/42P01|schema cache|does not exist|Could not find the table/i.test(text)) {
    return "数据表还没有建立。请先在 Supabase 执行 sql/001_platform.sql。";
  }
  if (/42501|row-level|permission/i.test(text)) return "当前身份不能读写这些数据。";
  return "没有保存成功，请再试一次。";
}
