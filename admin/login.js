import { isAdmin, supabase } from "./auth.js";

const form = document.getElementById("login-form");
const status = document.getElementById("status");
const email = document.getElementById("email");

const existing = await supabase.auth.getSession();
if (isAdmin(existing.data.session?.user)) location.replace("dashboard.html");

supabase.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") document.getElementById("recovery").hidden = false;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "正在登录…";
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.value.trim(),
    password: document.getElementById("password").value
  });
  if (error) {
    status.textContent = "邮箱或密码不对。";
    return;
  }
  if (!isAdmin(data.user)) {
    await supabase.auth.signOut();
    status.textContent = "这个账号没有管理权限。";
    return;
  }
  location.replace("dashboard.html");
});

document.getElementById("recover").addEventListener("click", async (event) => {
  event.preventDefault();
  const address = email.value.trim();
  if (!address) {
    status.textContent = "先填写邮箱，再找回密码。";
    return;
  }
  const { error } = await supabase.auth.resetPasswordForEmail(address, {
    redirectTo: location.href.split("#")[0]
  });
  status.textContent = error ? "重置邮件没有发出。" : "如果这个邮箱已注册，会收到重置邮件。";
});

document.getElementById("save-new").addEventListener("click", async () => {
  const next = document.getElementById("new-password").value;
  if (next.length < 6) {
    status.textContent = "密码至少 6 位。";
    return;
  }
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) {
    status.textContent = "新密码没有保存。";
    return;
  }
  const { data } = await supabase.auth.getUser();
  if (!isAdmin(data.user)) {
    await supabase.auth.signOut();
    status.textContent = "密码已更新，但这个账号没有管理权限。";
    return;
  }
  location.replace("dashboard.html");
});
