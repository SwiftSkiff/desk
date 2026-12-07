import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";

const slot = document.getElementById("published");
if (!slot) throw new Error("missing");

const page = document.body.getAttribute("data-page");
const table = page === "experiments" ? "platform_experiments" : "platform_logs";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "sb-desk-public" }
});

const { data, error } = await supabase.from(table).select("*").eq("published", true).order("updated_at", { ascending: false });
if (error) {
  const note = document.createElement("p");
  note.className = "note";
  const missing = /42P01|schema cache|does not exist|Could not find the table/i.test(`${error.message} ${error.code}`);
  note.textContent = missing ? "已发布内容还没有接到数据库。下面仍是原来的说明。" : "已发布内容暂时没有读到。下面仍是原来的说明。";
  slot.before(note);
} else if (data.length) {
  document.querySelector("main > .empty")?.remove();
  data.forEach((row) => {
    const article = document.createElement("article");
    article.className = "empty";
    const title = document.createElement("h2");
    title.textContent = row.title || "未命名";
    article.append(title);
    const parts = page === "experiments"
      ? [row.note]
      : [row.project, row.problem, row.approach, row.ai_note, row.result].filter(Boolean);
    parts.forEach((text) => {
      const p = document.createElement("p");
      p.className = "note";
      p.textContent = text;
      article.append(p);
    });
    slot.append(article);
  });
}
