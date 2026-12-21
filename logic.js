const pad = (n) => String(n).padStart(2, "0");
function clock(d, full) {
  const h = d.getHours();
  return [
    full ? "" : h < 12 ? "오전" : "오후",
    pad(full ? h : h % 12 || 12) + ":" + pad(d.getMinutes()),
    pad(d.getSeconds()),
  ];
}
function elapsed(ms) {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map(pad)
    .join(":");
}
function condition(c, day) {
  if (c === 0) return [day ? "sun" : "moon", "맑음"];
  if (c <= 2) return ["cloud", "구름 조금"];
  if (c === 3) return ["cloud", "흐림"];
  if (c <= 48) return ["wind", "안개"];
  if (c >= 95) return ["cloud-lightning", "뇌우"];
  if ((c >= 71 && c <= 77) || c >= 85) return ["cloud-snow", "눈"];
  return ["cloud-rain", c <= 57 ? "이슬비" : "비"];
}
module.exports = { clock, elapsed, condition };
