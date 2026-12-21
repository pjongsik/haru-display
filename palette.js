const presets = [
  ["먹빛", "#101928", "#F5F8FF"],
  ["한지", "#FFF4DE", "#392818"],
  ["솔숲", "#0C382F", "#C9FFDF"],
  ["라벤더", "#EDE6FF", "#372058"],
  ["흑백", "#000000", "#FFFFFF"],
  ["노을", "#411C2A", "#FFD9A3"],
];
function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const n = parseInt(channel, 16) / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
function contrast(bg, fg) {
  const a = luminance(bg),
    b = luminance(fg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
module.exports = { presets, contrast };
