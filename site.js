(function () {
  var page = document.body.getAttribute("data-page") || "";
  var root = /\/projects\//.test(location.pathname) ? "../" : "";
  var items = [
    ["home", "index.html", "首页"],
    ["projects", "projects.html", "项目作品"],
    ["log", "log.html", "开发日志"],
    ["experiments", "experiments.html", "技术实验"],
    ["about", "about.html", "关于我"]
  ];
  var links = items.map(function (item) {
    var current = item[0] === page ? ' aria-current="page"' : "";
    return '<a href="' + root + item[1] + '"' + current + ">" + item[2] + "</a>";
  }).join("");
  var header = document.getElementById("site-header");
  var footer = document.getElementById("site-footer");
  if (header) {
    header.innerHTML =
      '<header class="bar">' +
      '<a class="brand" href="' + root + 'index.html">XIAOZHOU · DEV</a>' +
      '<nav aria-label="栏目">' + links + "</nav>" +
      "</header>";
  }
  if (footer) {
    footer.innerHTML =
      '<footer class="foot">' +
      "<p>个人 AI 共创开发空间</p>" +
      '<a href="https://github.com/xiaozhoukuaipao">GitHub</a>' +
      "</footer>";
  }
})();
