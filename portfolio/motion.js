const layer = document.querySelector("canvas"),
  ctx = layer.getContext("2d");
const button = document.querySelector("button");
const cards = [...document.querySelectorAll(".panel")];
let active,
  frame,
  trail = [],
  paused = false;
function resize() {
  const scale = Math.min(window.devicePixelRatio, 2);
  layer.width = innerWidth * scale;
  layer.height = innerHeight * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
resize();
window.addEventListener("resize", resize);
function clear() {
  active?.classList.remove("active");
  active = null;
}
function draw(now) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  trail = trail.filter((p) => now - p.time < 540);
  for (const p of trail) {
    const life = 1 - Math.max(0, now - p.time) / 540;
    ctx.globalAlpha = life * 0.8;
    ctx.fillStyle = p.color;
    const size = life * 7;
    ctx.fillRect(p.x, p.y - 22 * (1 - life), size, size);
  }
  frame = trail.length ? requestAnimationFrame(draw) : null;
}
function move(e) {
  if (paused) return;
  const card = e.target.closest(".panel");
  if (card !== active) clear();
  if (card) {
    active = card;
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width,
      y = (e.clientY - box.top) / box.height;
    card.style.setProperty("--x", x * 100 + "%");
    card.style.setProperty("--y", y * 100 + "%");
    card.style.setProperty("--rx", (0.5 - y) * 5 + "deg");
    card.style.setProperty("--ry", (x - 0.5) * 5 + "deg");
    card.classList.add("active");
  }
  const x = Math.floor(e.clientX / 12) * 12,
    y = Math.floor(e.clientY / 12) * 12;
  if (x !== trail.at(-1)?.x || y !== trail.at(-1)?.y) {
    trail.push({
      x,
      y,
      time: performance.now(),
      color: trail.length % 3 ? "#ff3944" : "#ffb29a",
    });
    if (trail.length > 48) trail.shift();
    if (!frame) frame = requestAnimationFrame(draw);
  }
}
document.addEventListener("pointermove", move);
document.addEventListener("pointerdown", move);
document.addEventListener("pointerup", (e) => {
  if (e.pointerType !== "mouse") clear();
});
document.documentElement.addEventListener("pointerleave", clear);
window.addEventListener("scroll", clear, { passive: true });
function motion(off) {
  paused = off;
  document.body.classList.toggle("paused", off);
  button.textContent = off ? "Play motion" : "Pause motion";
  if (off) {
    clear();
    trail = [];
  }
  for (const card of cards) {
    const img = card.querySelector("img");
    if (
      !img ||
      card.classList.contains("showcase") ||
      !img.complete ||
      !img.naturalWidth
    )
      continue;
    if (paused) {
      const still = document.createElement("canvas");
      still.width = img.naturalWidth;
      still.height = img.naturalHeight;
      still.getContext("2d").drawImage(img, 0, 0);
      img.src = still.toDataURL();
    } else img.src = img.dataset.original;
  }
}
for (const img of document.images)
  img.dataset.original = img.getAttribute("src");
button.disabled = true;
window.addEventListener("load", () => {
  button.disabled = false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) motion(true);
});
button.onclick = () => motion(!paused);
