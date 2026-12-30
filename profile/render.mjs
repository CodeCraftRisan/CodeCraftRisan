import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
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
const face = "profile/avatar.jpg",
  custom = fs.existsSync(face);
const photo = custom
  ? face
  : fs.existsSync("profile/data/photo")
    ? "profile/data/photo"
    : await (async () => {
        const res = await fetch(
          "https://github.com/" +
            encodeURIComponent(c.username) +
            ".png?size=420",
        );
        if (!res.ok) throw Error("Avatar " + res.status);
        return Buffer.from(await res.arrayBuffer());
      })();
const pix = await sharp(photo)
  .rotate()
  .resize(40, 40, { position: "attention" })
  .flatten({ background: "#fff" })
  .greyscale()
  .raw()
  .toBuffer();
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
    `class="${type}" style="animation-delay:${Math.round(i)-3400}ms"`;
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
.noise{opacity:0}@media(prefers-reduced-motion:no-preference){
.pop,.flip,.drop,.sweep,.line,.noise{animation:pop 12s infinite both;transform-box:fill-box;transform-origin:center}
.flip{animation-name:flip}.drop{animation-name:drop}.sweep{animation-name:sweep}.line{animation-name:line;transform-origin:top}.noise{animation-name:noise}
@keyframes pop{0%,100%{opacity:0;transform:scale(.45)}4%,87%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,100%{opacity:0;transform:scaleX(0)}5%,87%{opacity:1;transform:scaleX(1)}}
@keyframes line{0%,100%{transform:scaleY(0)}13%,88%{transform:scaleY(1)}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-20px)}4%,87%{opacity:1;transform:translateY(0)}}
@keyframes noise{0%,100%{opacity:1}9%,87%{opacity:0}}
@keyframes sweep{0%,100%{opacity:0}4%{opacity:1}10%{fill:${ink}}16%,88%{opacity:1;fill:${hot}}}
}</style>${rect(1, 1, w - 2, h - 2, bg, 24, `stroke="${edge}" stroke-width="2"`)}${inner}</svg>`;
    const valid = XMLValidator.validate(svg);
    if (valid !== true) throw Error(JSON.stringify(valid));
    fs.writeFileSync(`${dir}/${id}-${mode}.svg`, svg);
    out[id] = alt;
  };
  let s = each(40, (y) =>
    wrap(
      each(40, (x) => {
        const v = pix[y * 40 + x],
          idx = custom
            ? Math.round(((255 - v) * 6) / 255)
            : v > 225
              ? 0
              : Math.min(6, Math.ceil((240 - v) / 9));
        return rect(42 + x * 8.5, 40 + y * 8.5, 7.3, 7.3, palette[idx], 1.45);
      }),
      y * 18,
    ),
  );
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
    title("git log --graph") +
    txt(1235, 56, "HEAD -> main", 24, hot, "end") +
    rect(58, 106, 5, 177, red, 2, anim(0, "line"));
  c.log.forEach(([when, msg], i) => {
    const y = 115 + 57 * i;
    s += wrap(
      rect(50, y - 17, 21, 21, hot) +
        txt(
          98,
          y,
          createHash("sha1").update(msg).digest("hex").slice(0, 7),
          23,
          hot,
        ) +
        txt(248, y, msg, 25) +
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
  await card("stack", 1280, 414, s, c.stack.map((t) => t[0]).join(", "));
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
    title("Selected projects") +
      txt(1230, 58, "04 / REPOSITORIES", 22, muted, "end") +
      each(5, (i) =>
        rect(400 + 25 * i, 38, 17, 17, levels[i], 3, anim(i * 180)),
      ),
    "Selected projects",
  );
  for (const [i, [name, repo, desc, lang, ...tags]] of c.projects.entries()) {
    s =
      txt(
        35,
        50,
        "0" + (i + 1) + " / " + (i > 1 ? "SOURCE" : "FEATURED"),
        21,
        hot,
      ) +
      txt(592, 52, "+", 34, hot, "end") +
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
  for (const [i, [label, id]] of c.links.entries()) {
    await card(
      "link" + i,
      300,
      88,
      wrap(logo(id, 26, 25, 38, hot), 180 * i, "flip") + txt(84, 54, label, 24),
      label,
    );
  }
  s =
    txt(41, 69, "$ git push origin main", 25) +
    each(27, (i) => rect(410 + i * 19, 49, 15, 18, hot, 3, anim(i * 57))) +
    wrap(txt(1237, 69, "Everything up-to-date", 22, muted, "end"), 1620);
  await card(
    "footer",
    1280,
    116,
    s,
    "git push origin main · Everything up-to-date",
  );
}
const pic = (id, width = 100, url = "") => {
  const img = `<picture><source media="(prefers-color-scheme: dark)" srcset="./${dir}/${id}-dark.svg"><img width="${width}%" src="./${dir}/${id}-light.svg" alt="${esc(out[id])}"></picture>`;
  return url ? `<a href="${esc(url)}">${img}</a>` : img;
};
const git = "https://github.com/" + c.username;
const md =
  [
    pic("header"),
    `<img align="right" width="128" src="./profile/risan-avatar.gif" alt="Risan's animated developer avatar">`,
    `**[Meridian ERP](${git}/${c.projects[0][1]})** &nbsp; [Launch ERP demo →](${c.demo}) · [Test results](${git}/${c.projects[0][1]}/actions/workflows/ci.yml)

As **Admin**, issue a webcam and trace it in the stock ledger. Switch to **Employee** to see personal tasks.

**[MedCore](${git}/${c.projects[1][1]})** &nbsp; [Launch MedCore demo →](${c.medcoreDemo}) · [Test results](${git}/medcore/actions/workflows/portal.yml)

As **Patient**, book a visit and retry a declined payment. Switch to **Doctor** to see the confirmed visit on the schedule.

_Both demos use fictional data and one-click sign-in. Allow about a minute for a sleeping server to start._`,
    pic("work"),
    ...[0, 2].map((i) =>
      [i, i + 1]
        .map((j) => pic("project" + j, 49, git + "/" + c.projects[j][1]))
        .join(" "),
    ),
    `[Try MedCore’s booking and payment tests →](${git}/medcore#try-the-booking-and-payment-scenarios)

I’m a CSE graduate from Ahsanullah University of Science and Technology. I’m open to early-career roles in backend development, ERP implementation and application support.`,
    pic("about"),
    pic("stack"),
    pic("stats", 49) + " " + pic("languages", 49),
    pic("calendar"),
    c.links.map((l, i) => pic("link" + i, 23, l[2])).join(" "),
    pic("footer"),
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
