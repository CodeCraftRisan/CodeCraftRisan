import fs from "node:fs";

import * as icons from "simple-icons";
import subset from "subset-font";
import { XMLValidator } from "fast-xml-parser";
const read = (p) => JSON.parse(fs.readFileSync(p)),
  c = read("profile/config.json"),
  dir = "profile/cards",
  path = "profile/data/github.json",
  sample = !fs.existsSync(path);
const d = sample
  ? {
      stats: [180, 27, 9, 14, 19],
      followers: 12,
      lang: {
        TypeScript: 40,
        PHP: 27,
        Python: 15,
        Go: 9,
        JavaScript: 7,
        Other: 2,
      },
      weeks: Array.from({ length: 52 }, (_, w) =>
        Array.from({ length: 7 }, (_, i) => ({
          date: new Date(Date.UTC(2025, 0, 5 + w * 7 + i))
            .toISOString()
            .slice(0, 10),
          contributionCount: (w * 7 + i * 3) % 11 < 6 ? 0 : 1,
        })),
      ),
      total: 165,
    }
  : read(path);
const days = d.weeks.flat();
let run = [],
  best = [];
for (const day of days) {
  run = day.contributionCount ? [...run, day] : [];
  if (run.length > best.length) best = run;
}
const top = Object.entries(d.lang).sort((a, b) => b[1] - a[1]),
  group = top.slice(0, 5);
if (top.length > 5)
  group.push(["Other", top.slice(5).reduce((n, e) => n + e[1], 0)]);
const sum = group.reduce((n, e) => n + e[1], 0),
  pct = group.map((e) => (e[1] * 100) / sum),
  alloc = pct.map(Math.floor);
pct
  .map((v, i) => [i, v - alloc[i]])
  .sort((a, b) => b[1] - a[1])
  .slice(0, 100 - alloc.reduce((n, x) => n + x, 0))
  .forEach(([i]) => alloc[i]++);
const grid = alloc.flatMap((n, i) => Array(n).fill(i));
const fmt = (n) => n.toLocaleString("en-US");
const font = fs.readFileSync(
  "node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff",
);
const face = fs.readFileSync("profile/risan-avatar.gif").toString("base64");
const glyphs = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
};
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const out = {},
  previews = [],
  fonts = new Map();
fs.mkdirSync(dir, { recursive: true });
for (const mode of ["dark", "light"]) {
  const dark = mode === "dark",
    [bg, edge, ink, muted, zero, a, b, red, hot] = (
      dark
        ? "140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E"
        : "FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10"
    )
      .split(" ")
      .map((v) => "#" + v);
  const levels = [zero, a, b, red, hot],
    palette = dark
      ? [zero, a, "#761118", b, red, hot, "#ffa39a"]
      : [zero, a, b, "#f65b56", red, hot, "#60080d"];
  const rect = (x, y, w, h, color, r = 4, attr = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${attr}/>`;
  const txt = (x, y, t, size = 24, col = ink, anchor = "start") =>
    `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" text-anchor="${anchor}">${esc(t)}</text>`;
  const anim = (i, type = "pop") =>
    `class="${type}" style="animation-delay:${Math.round(i) - 3400}ms"`;
  const wrap = (s, i, type) => `<g ${anim(i, type)}>${s}</g>`;
  const logo = (id, x, y, w, color = ink) =>
    `<g transform="translate(${x} ${y}) scale(${w / 24})" fill="${color}"><path d="${icons["si" + id]?.path || "M2 2h20v20H2z"}"/></g>`;
  const title = (s, n) =>
    rect(42, 39, 16, 16, red, 3) +
    txt(78, 58, s, 29) +
    (n ? txt(n - 39, 56, sample ? "Sample data" : "", 19, hot, "end") : "");
  const card = async (id, w, h, inner, alt) => {
    const chars = [
      ...new Set(
        inner
          .replace(/<[^>]*>/g, "")
          .replaceAll("&amp;", "&")
          .replaceAll("&gt;", ">")
          .replaceAll("&lt;", "<"),
      ),
    ]
      .sort()
      .join("");
    if (!fonts.has(chars))
      fonts.set(
        chars,
        (await subset(font, chars, { targetFormat: "woff2" })).toString(
          "base64",
        ),
      );
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${esc(alt)}</title>
<style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${fonts.get(chars)}) format('woff2');font-weight:700}text{font-family:JB,monospace;font-weight:700}
.noise{opacity:0}
@media(prefers-reduced-motion:no-preference){
.pop,.flip,.drop,.sweep,.line,.noise,.orbit,.flow{animation:pop 3.6s infinite ease-in-out;transform-box:fill-box;transform-origin:center}
.flip{animation-name:flip}.drop{animation-name:drop}.sweep{animation-name:sweep}.line{animation-name:line;transform-origin:top}.noise{animation-name:noise}
.flow{animation:flow 4s infinite linear}.orbit{animation:orbit 5s infinite linear}
@keyframes orbit{to{stroke-dashoffset:-1296}}
@keyframes flow{0%{transform:translateX(-160px)}100%{transform:translateX(${w}px)}}
@keyframes pop{0%,55%,100%{opacity:1}75%{opacity:.75;transform:translateY(-3px)}}
@keyframes flip{0%,55%,100%{transform:translateY(0)}78%{transform:translateY(-7px);fill:${red}}}
@keyframes line{50%{transform:scaleY(.93)}}
@keyframes drop{0%,60%,100%{opacity:1}80%{opacity:.55;transform:translateY(-4px)}}
@keyframes noise{0%,70%,100%{opacity:0}85%{opacity:.22}}
@keyframes sweep{0%,60%,100%{fill:${hot}}78%{fill:${ink};transform:scale(.87)}}
}</style>${rect(1, 1, w - 2, h - 2, bg, 24, `stroke="${edge}" stroke-width="2"`)}${inner}<g class="flow">${each(7, (i) => rect(i * 18, h - 8, 14, 4, hot, 2, `opacity="${(i + 1) / 9}"`))}</g></svg>`;
    const valid = XMLValidator.validate(svg);
    if (valid !== true) throw Error(JSON.stringify(valid));
    fs.writeFileSync(`${dir}/${id}-${mode}.svg`, svg);
    out[id] = alt;
  };
  let s = `<defs><clipPath id="face"><rect x="45" y="45" width="330" height="330" rx="36"/></clipPath></defs>
  <rect x="39" y="39" width="342" height="342" rx="42" fill="${red}" />
  <image x="45" y="45" width="330" height="330" clip-path="url(#face)" href="data:image/gif;base64,${face}"/>
  <rect x="39" y="39" width="342" height="342" rx="42" fill="none" stroke="${hot}" stroke-width="6" stroke-dasharray="96 1200" class="orbit"/>`;
  const step = Math.min(26, Math.floor(802 / (6 * c.name.length - 1))),
    cols = c.name.length * 6 - 1;
  s +=
    txt(440, 69, "@" + c.username, 26, muted) +
    txt(1230, 69, "01 / PROFILE", 20, hot, "end");
  s += each(cols, (x) =>
    each(7, (y) => {
      const on =
          glyphs[c.name.toUpperCase()[Math.floor(x / 6)]][y] & (16 >> (x % 6)),
        px = 440 + x * step,
        py = 190 + (y - 3.5) * step;
      return (
        rect(px, py, step - 4, step - 4, zero) +
        rect(
          px,
          py,
          step - 4,
          step - 4,
          levels[(x * 13 + y * 7 + x * y * 17) % 5],
          4,
          anim(x * 18, "noise"),
        ) +
        (on
          ? rect(
              px,
              py,
              step - 4,
              step - 4,
              hot,
              4,
              anim(x * 35 + y * 19, "sweep"),
            )
          : "")
      );
    }),
  );
  s += txt(440, 335, c.role, 35) + txt(440, 380, c.location, 26, muted);
  await card("header", 1280, 420, s, `${c.name} | ${c.role} | ${c.location}`);
  s =
    title("Milestones") +
    txt(1235, 56, "AUST / CSE", 24, hot, "end") +
    rect(58, 106, 5, 177, red, 2, anim(0, "line"));
  c.log.forEach(([when, msg], i) => {
    const y = 115 + 57 * i;
    s += wrap(
      rect(50, y - 17, 21, 21, hot) +
        txt(98, y, "0" + (i + 1), 23, hot) +
        txt(176, y, msg, 25) +
        txt(1232, y, when, 23, muted, "end"),
      i * 315,
    );
  });
  await card("about", 1280, 330, s, c.log.map((l) => l.join(" ")).join(". "));
  s = title("Tech stack");
  c.stack.forEach(([label, id], i) => {
    const x = 42 + (i % 8) * 151,
      y = 88 + Math.floor(i / 8) * 149;
    s += wrap(
      rect(x, y, 137, 137, zero, 13) +
        logo(id, x + 42, y + 23, 53, hot) +
        txt(x + 68, y + 111, label, 20, ink, "middle"),
      i * 88,
      "flip",
    );
  });
  await card("stack", 1280, 563, s, c.stack.map((t) => t[0]).join(", "));
  const labels = ["Commits", "PRs", "Issues", "Stars", "Repos"];
  s = title("GitHub activity", 630);
  d.stats.forEach((n, i) => {
    const x = 80 + i * 117,
      rows = n
        ? Math.ceil((10 * Math.log1p(n)) / Math.log1p(Math.max(...d.stats)))
        : 0;
    s += each(rows, (j) =>
      each(4, (k) =>
        rect(
          x - 38 + 20 * k,
          314 - j * 20,
          17,
          17,
          levels[1 + Math.floor((j * 3) / rows)],
          3,
          anim(j * 86 + i * 66 + k * 26, "drop"),
        ),
      ),
    );
    s +=
      txt(x, 294 - rows * 20, fmt(n), 25, ink, "middle") +
      txt(x, 366, labels[i], 21, ink, "middle");
  });
  s += txt(
    315,
    409,
    "Year of activity / current stars & repos",
    19,
    muted,
    "middle",
  );
  await card(
    "stats",
    630,
    442,
    s,
    (sample ? "Sample data. " : "") +
      labels.map((l, i) => l + " " + d.stats[i]).join(", "),
  );
  s = title("Languages", 630);
  const colors = [
    hot,
    red,
    dark ? "#b42746" : "#e97d6f",
    dark ? "#913a56" : "#ae4670",
    dark ? "#f9a197" : "#f4aa97",
    muted,
  ];
  grid.forEach(
    (i, k) =>
      (s += rect(
        38 + (k % 10) * 28,
        98 + Math.floor(k / 10) * 28,
        24,
        24,
        colors[i],
        4,
        anim(k * 15),
      )),
  );
  group.forEach(([name], i) => {
    const y = 130 + i * 44;
    s +=
      rect(341, y - 17, 17, 17, colors[i]) +
      txt(368, y, name.length > 12 ? name.slice(0, 11) + "…" : name, 20) +
      txt(596, y, alloc[i] + "%", 20, muted, "end");
  });
  s += txt(
    315,
    409,
    "Public code by bytes / 1 square = 1%",
    19,
    muted,
    "middle",
  );
  await card(
    "languages",
    630,
    442,
    s,
    (sample ? "Sample data. " : "") +
      group.map(([n], i) => n + " " + alloc[i] + "%").join(", "),
  );
  s = title("Contribution calendar", 1280);
  const peak = Math.max(1, ...days.map((x) => x.contributionCount));
  d.weeks.forEach((week, i) =>
    week.forEach(({ date, contributionCount: n }) => {
      const x = 42 + i * 16,
        y = 112 + new Date(date + "T00:00:00Z").getUTCDay() * 16,
        active = best.findIndex((t) => t.date === date);
      s += rect(
        x,
        y,
        13,
        13,
        n ? levels[Math.ceil((3 * Math.log1p(n)) / Math.log1p(peak))] : zero,
        2,
        anim(i * 14),
      );
      if (active >= 0)
        s += rect(
          x,
          y,
          13,
          13,
          hot,
          2,
          anim(780 + (active * 900) / best.length),
        );
      if (date.endsWith("-01") && i < 51)
        s += txt(
          x,
          98,
          new Date(date).toLocaleString("en-US", {
            month: "short",
            timeZone: "UTC",
          }),
          16,
          muted,
        );
    }),
  );
  [
    ["Contributions", fmt(d.total)],
    ["Current streak", run.length + "d"],
    ["Longest streak", best.length + "d"],
    ["Followers", fmt(d.followers)],
  ].forEach(
    ([l, v], i) =>
      (s +=
        txt(938, 106 + i * 41, l, 22, muted) +
        txt(1234, 106 + i * 41, v, 24, ink, "end")),
  );
  s +=
    txt(42, 270, days[0].date + " to " + days.at(-1).date, 21, muted) +
    txt(
      1234,
      270,
      best.length
        ? "Best run  " + best[0].date + " to " + best.at(-1).date
        : "No streak yet",
      20,
      hot,
      "end",
    );
  await card(
    "calendar",
    1280,
    307,
    s,
    (sample ? "Sample data. " : "") +
      d.total +
      " contributions. Current streak " +
      run.length +
      " days. Longest " +
      best.length +
      " days.",
  );
  await card(
    "work",
    1280,
    96,
    title("More projects") +
      txt(1230, 58, "02 / REPOSITORIES", 22, muted, "end") +
      each(5, (i) =>
        rect(400 + 25 * i, 38, 17, 17, levels[i], 3, anim(i * 180)),
      ),
    "More projects",
  );
  await card(
    "featured",
    1280,
    96,
    title("Featured projects") +
      txt(1230, 58, "01 / LIVE WORK", 22, muted, "end"),
    "Featured projects",
  );
  const entries = [
    ...c.projects,
    ...c.featured.map((p) => [p.name, p.repo, p.desc, ...p.stack]),
  ];
  for (const [i, [name, repo, desc, lang, ...tags]] of entries.entries()) {
    const feature = c.featured[i - c.projects.length];
    s =
      txt(
        35,
        50,
        feature
          ? feature.area.toUpperCase() +
              (feature.slug === "signal" ? " / REPORT" : " / LIVE DEMO")
          : "0" + (i + 1) + " / " + (i > 2 ? "SOURCE" : "LIVE DEMO"),
        21,
        hot,
      ) +
      wrap(txt(592, 52, "↗", 34, hot, "end"), i * 110) +
      txt(35, 105, name, 37);
    const lines = [""];
    for (const word of desc.split(" ")) {
      if ((lines.at(-1) + " " + word).trim().length > 38) lines.push("");
      lines[lines.length - 1] = (lines.at(-1) + " " + word).trim();
    }
    lines.forEach((l, j) => (s += txt(35, 153 + j * 33, l, 24, muted)));
    s += rect(36, 241, 16, 16, hot, 8) + txt(63, 257, lang, 21);
    let x = 86 + lang.length * 13;
    tags.forEach((tag, j) => {
      const w = 24 + tag.length * 12;
      s += wrap(
        rect(x, 226, w, 43, zero, 9) +
          txt(x + w / 2, 254, tag, 19, ink, "middle"),
        j * 240,
      );
      x += w + 9;
    });
    await card(
      "project" + i,
      630,
      300,
      s,
      name + " — " + desc + " " + [lang, ...tags].join(", "),
    );
  }
  await card(
    "enter",
    1280,
    104,
    rect(2, 2, 1276, 100, red, 22) +
      txt(44, 65, "Open interactive portfolio", 34, "#fff") +
      txt(1232, 62, "MOVE / TAP   >>", 25, "#fff", "end"),
    "Open interactive portfolio · Mouse and touch",
  );
  await card(
    "intro",
    1280,
    146,
    txt(
      42,
      60,
      "CSE graduate from Ahsanullah University of Science and Technology.",
      28,
    ) +
      txt(
        42,
        109,
        "Open to backend, ERP implementation and application support roles.",
        26,
        muted,
      ),
    "AUST CSE graduate open to backend, ERP and application support roles",
  );
  const sources = [
    ...c.links,
    ...c.featured.map((p) => [
      p.slug[0].toUpperCase() + p.slug.slice(1) + " code",
      p.icon,
    ]),
  ];
  for (const [i, [label, id]] of sources.entries()) {
    await card(
      "link" + i,
      300,
      88,
      wrap(logo(id, 26, 25, 38, hot), 180 * i, "flip") + txt(84, 54, label, 24),
      label,
    );
  }
  s =
    txt(41, 69, "$ git remote -v", 25) +
    each(27, (i) => rect(410 + i * 19, 49, 15, 18, hot, 3, anim(i * 57))) +
    wrap(txt(1237, 69, "All repositories >>", 22, muted, "end"), 1620);
  await card("footer", 1280, 116, s, "Browse all repositories");
}
const pic = (id, width = 100, url = "") => {
  const img = `<picture><source media="(prefers-color-scheme: dark)" srcset="./${dir}/${id}-dark.svg"><img width="${width}%" src="./${dir}/${id}-light.svg" alt="${esc(out[id])}"></picture>`;
  return url ? `<a href="${esc(url)}">${img}</a>` : img;
};
const git = "https://github.com/" + c.username;
const demos = [c.demo, c.medcoreDemo, "https://blockrelief-risan.onrender.com"];
const md =
  [
    pic("header", 100, c.portfolio),
    pic("enter", 100, c.portfolio),
    pic("intro"),
    pic("featured"),
    ...[0, 2].map((i) =>
      c.featured
        .slice(i, i + 2)
        .map((p, k) => pic("project" + (c.projects.length + i + k), 49, p.live))
        .join(" "),
    ),
    c.featured
      .map((p, i) => pic("link" + (c.links.length + i), 24, git + "/" + p.repo))
      .join(" "),
    pic("work"),
    ...[0, 2].map((i) =>
      [i, i + 1]
        .map((j) =>
          pic("project" + j, 49, demos[j] || git + "/" + c.projects[j][1]),
        )
        .join(" "),
    ),
    c.projects.map((p, i) => pic("link" + i, 23, git + "/" + p[1])).join(" "),
    pic("about"),
    pic("stack"),
    pic("stats", 49) + " " + pic("languages", 49),
    pic("calendar"),
    pic("footer", 100, git + "?tab=repositories"),
  ].join("\n\n") + "\n";
fs.writeFileSync("README.md", md);
console.log("Validated and built cards:", Object.keys(out).length * 2);
const preview = (mode) =>
  `<section style="background:${mode === "dark" ? "#0d1117;color:white" : "white;color:black"}"><h2>${mode}</h2>${md
    .replace(/<source [^>]+>/g, "")
    .replaceAll("-light.svg", "-" + mode + ".svg")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replaceAll("**", "")
    .replaceAll("\n\n", "<p>")}</section>`;
fs.writeFileSync(
  "preview.html",
  '<!doctype html><meta charset="utf-8"><title>Risan | Profile preview</title><style>body{margin:0;font:16px/1.55 system-ui;background:#888}section{margin:auto;max-width:880px;padding:24px}a{color:#488cec}img{height:auto;vertical-align:middle}</style>' +
    preview("dark") +
    preview("light"),
);
