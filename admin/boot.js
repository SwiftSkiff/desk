import { dbMessage, requireAdmin, supabase } from "./auth.js";

const user = await requireAdmin();
if (!user) throw new Error("redirect");

const who = document.getElementById("who");
if (who) who.textContent = "已登录";
const out = document.getElementById("sign-out");
if (out) {
  out.addEventListener("click", async () => {
    await supabase.auth.signOut();
    location.replace("index.html");
  });
}

const page = document.body.getAttribute("data-page");
const status = document.getElementById("status");

function say(text) {
  if (status) status.textContent = text;
}

if (page === "profile") {
  const nickname = document.getElementById("nickname");
  const bio = document.getElementById("bio");
  const avatar = document.getElementById("avatar");
  const { data, error } = await supabase.from("platform_profiles").select("nickname,bio,avatar_url").eq("id", user.id).maybeSingle();
  if (error) say(dbMessage(error));
  else if (data) {
    nickname.value = data.nickname || "";
    bio.value = data.bio || "";
    avatar.value = data.avatar_url || "";
  }
  document.getElementById("save-profile").addEventListener("click", async () => {
    const row = {
      id: user.id,
      nickname: nickname.value.trim(),
      bio: bio.value.trim(),
      avatar_url: avatar.value.trim(),
      updated_at: new Date().toISOString()
    };
    const saved = await supabase.from("platform_profiles").upsert(row);
    if (saved.error) {
      say(dbMessage(saved.error));
      return;
    }
    const again = await supabase.from("platform_profiles").select("nickname,bio,avatar_url").eq("id", user.id).single();
    if (again.error) say(dbMessage(again.error));
    else say(`已保存：${again.data.nickname || "未填昵称"}`);
  });
}

if (page === "settings") {
  document.getElementById("save-password").addEventListener("click", async () => {
    const next = document.getElementById("next").value;
    const again = document.getElementById("again").value;
    if (next.length < 6) {
      say("密码至少 6 位。");
      return;
    }
    if (next !== again) {
      say("两次输入不一致。");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: next });
    say(error ? "新密码没有保存。" : "新密码已保存。");
    document.getElementById("next").value = "";
    document.getElementById("again").value = "";
  });
}

async function bindRecords(table, fields, listId, emptyText) {
  const list = document.getElementById(listId);
  const form = document.getElementById("record-form");
  if (!list || !form) return;
  let editing = null;

  async function load() {
    const { data, error } = await supabase.from(table).select("*").eq("owner_id", user.id).order("updated_at", { ascending: false });
    if (error) {
      say(dbMessage(error));
      return;
    }
    list.innerHTML = "";
    if (!data.length) {
      list.innerHTML = `<p class="lead">${emptyText}</p>`;
      return;
    }
    data.forEach((row) => {
      const item = document.createElement("article");
      item.className = "card spaced";
      const title = document.createElement("h2");
      title.textContent = row.title || "未命名";
      const meta = document.createElement("p");
      meta.textContent = row.published ? "已发布" : "草稿";
      const actions = document.createElement("p");
      actions.className = "links";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "ghost";
      edit.textContent = "编辑";
      edit.addEventListener("click", () => {
        editing = row.id;
        fields.forEach((field) => {
          const input = form.elements[field];
          if (!input) return;
          input.value = field === "published" ? "" : (row[field] || "");
        });
        const published = form.elements.published;
        if (published) published.checked = Boolean(row.published);
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ghost";
      remove.textContent = "删除";
      remove.addEventListener("click", async () => {
        const result = await supabase.from(table).delete().eq("id", row.id);
        say(result.error ? dbMessage(result.error) : "已删除。");
        if (!result.error) load();
      });
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "ghost";
      toggle.textContent = row.published ? "撤回发布" : "发布";
      toggle.addEventListener("click", async () => {
        const result = await supabase.from(table).update({ published: !row.published, updated_at: new Date().toISOString() }).eq("id", row.id);
        say(result.error ? dbMessage(result.error) : (row.published ? "已撤回。" : "已发布。"));
        if (!result.error) load();
      });
      actions.append(edit, toggle, remove);
      item.append(title, meta, actions);
      list.append(item);
    });
  }

  document.getElementById("save-record").addEventListener("click", async () => {
    const row = { owner_id: user.id, updated_at: new Date().toISOString() };
    fields.forEach((field) => {
      const input = form.elements[field];
      if (!input) return;
      if (input.type === "checkbox") row[field] = input.checked;
      else row[field] = input.value.trim();
      if (field === "log_date" && !row[field]) row[field] = null;
    });
    if (!row.title) {
      say("请先写标题。");
      return;
    }
    const result = editing
      ? await supabase.from(table).update(row).eq("id", editing)
      : await supabase.from(table).insert(row);
    if (result.error) {
      say(dbMessage(result.error));
      return;
    }
    editing = null;
    form.reset();
    say("已保存。");
    load();
  });

  load();
}

if (page === "logs") {
  bindRecords("platform_logs", ["title", "log_date", "project", "problem", "approach", "ai_note", "result", "published"], "record-list", "还没有日志。");
}
if (page === "experiments") {
  bindRecords("platform_experiments", ["title", "note", "published"], "record-list", "还没有实验。");
}
