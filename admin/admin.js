(function () {
  var page = document.body.getAttribute("data-page") || "";
  var items = [
    ["dashboard", "dashboard.html", "概览"],
    ["profile", "profile.html", "个人资料"],
    ["projects", "projects.html", "项目概览"],
    ["logs", "logs.html", "开发日志"],
    ["experiments", "experiments.html", "技术实验"],
    ["settings", "settings.html", "账号设置"]
  ];
  var links = items.map(function (item) {
    var current = item[0] === page ? ' aria-current="page"' : "";
    return '<a href="' + item[1] + '"' + current + ">" + item[2] + "</a>";
  }).join("");
  var side = document.getElementById("admin-side");
  var top = document.getElementById("admin-top");
  if (side) {
    side.className = "side";
    side.innerHTML =
      '<a class="brand" href="dashboard.html">XIAOZHOU · ADMIN</a>' +
      '<nav aria-label="管理">' + links + "</nav>";
  }
  if (top) {
    top.className = "top";
    top.innerHTML =
      '<button type="button" class="menu" id="admin-menu">菜单</button>' +
      '<span class="who" id="who">正在确认身份</span>' +
      '<button type="button" class="ghost" id="sign-out">退出</button>';
    var button = document.getElementById("admin-menu");
    if (button) {
      button.addEventListener("click", function () {
        document.body.classList.toggle("open");
      });
    }
  }
})();
