import fs from "node:fs";
const cfg = JSON.parse(fs.readFileSync("profile/config.json"));
const git = "https://github.com/" + cfg.username;
const demos = [
  cfg.demo,
  cfg.medcoreDemo,
  "https://blockrelief-risan.onrender.com",
];
fs.mkdirSync("dist", { recursive: true });
function panel(id, span = 12, href = "") {
  const file = id + "-dark.svg";
  const xml = fs.readFileSync("profile/cards/" + file, "utf8");
  const alt = xml.match(/<title>(.*?)<\/title>/s)[1];
  if (alt.includes("Sample data") && process.env.RENDER)
    throw Error("Live data required");
  fs.copyFileSync("profile/cards/" + file, "dist/" + file);
  const esc = (t) =>
    t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const mobile = {
    intro:
      "CSE graduate from Ahsanullah University of Science and Technology. Open to backend, ERP implementation and application support roles.",
    about:
      "<strong>Milestones</strong>" +
      cfg.log
        .map(([time, event]) => `<p><b>${esc(time)}</b> ${esc(event)}</p>`)
        .join(""),
    stack:
      "<strong>Tech stack</strong>" +
      cfg.stack.map(([name]) => `<span>${esc(name)}</span>`).join(""),
    calendar: "<strong>Contribution calendar</strong>" + alt,
  }[id];
  const extra = mobile ? "<section>" + mobile + "</section>" : "";
  const tag = href ? "a" : "div";
  const label = href
    ? demos.includes(href)
      ? "Open live demo: "
      : "View source: "
    : "";
  return `<${tag} class="panel col${span} ${id}" ${href ? 'href="' + href + '"' : ""}><img src="${file}" alt="${label}${alt}">${extra}</${tag}>`;
}
function showcase(p) {
  const file = p.slug + ".webp";
  fs.copyFileSync("portfolio/previews/" + file, "dist/" + file);
  const action = p.slug === "signal" ? "View report" : "Live demo";
  return `<article class="panel col6 showcase">
    <a href="${p.live}" class="preview" aria-label="${p.name} · ${action}"><img width="640" height="365" src="${file}" alt="${p.name} preview"></a>
    <div class="copy"><div class="area">${p.area}</div><h2>${p.name}</h2>
    <p>${p.desc}</p><ul>${p.stack.map((t) => "<li>" + t + "</li>").join("")}</ul>
    <div class="actions"><a href="${p.live}">${action} ↗</a><a href="${git}/${p.repo}">Source code ↗</a></div></div>
  </article>`;
}
const content = [
  panel("header"),
  panel("intro"),
  '<h1 class="work-title">Featured projects</h1>',
  ...cfg.featured.map(showcase),
  panel("work"),
  ...cfg.projects.map((p, i) =>
    panel("project" + i, 6, demos[i] || git + "/" + p[1]),
  ),
  ...cfg.projects.map((p, i) => panel("link" + i, 3, git + "/" + p[1])),
  panel("about"),
  panel("stack"),
  panel("stats", 6),
  panel("languages", 6),
  panel("calendar"),
  panel("footer", 12, git + "?tab=repositories"),
].join("\n");
const html = fs.readFileSync("portfolio/index.html", "utf8");
fs.writeFileSync(
  "dist/index.html",
  html.replace("<!--cards-->", () => content),
);
for (const file of ["style.css", "motion.js"])
  fs.copyFileSync("portfolio/" + file, "dist/" + file);
