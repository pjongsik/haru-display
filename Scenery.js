import React from "react";
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  Rect,
  Path,
  Circle,
  Ellipse,
} from "react-native-svg";
import { StyleSheet } from "react-native";

export default React.memo(function Scenery({ w, h }) {
  let seed = 418;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const x = w * 0.71,
    y = h * 0.665,
    r = Math.min(w, h) * 0.05,
    water = h * 0.78;
  const ridge = (base, amp, phase, trees = false) => {
    let d = "M0 " + water;
    for (let i = 0; i <= w + 3; i += 3) {
      const t = i / w,
        z =
          h *
            (base +
              amp *
                (0.55 * Math.sin(t * 8 + phase) +
                  0.16 * Math.sin(t * 21 + phase) +
                  0.07 * Math.sin(t * 55) +
                  0.35 * Math.sin(t * 4))) +
          rand() * 3;
      d += " L" + i + " " + z;
      if (trees) {
        const a =
          (0.22 + rand()) *
          (0.13 + Math.pow(Math.abs(t - 0.56) * 2, 3)) *
          h *
          0.049;
        const b = a * 0.18;
        for (const [u, v] of [
          [-1, 0],
          [-0.45, 0.38],
          [-0.8, 0.32],
          [-0.28, 0.69],
          [-0.48, 0.61],
          [0, 1],
          [0.48, 0.61],
          [0.28, 0.69],
          [0.8, 0.32],
          [0.45, 0.38],
          [1, 0],
        ])
          d += " L" + (i + u * b) + " " + (z - v * a);
      }
    }
    return d + " L" + w + " " + water + "Z";
  };
  let glints = "";
  for (let i = 0; i < 95; i++) {
    const t = rand(),
      a = (0.18 + rand()) * r * (0.15 + t);
    glints +=
      "M" +
      (x + (rand() - 0.5) * r * (1 + 4 * t) - a / 2) +
      " " +
      (water + t * h * 0.095) +
      "h" +
      a;
  }
  return (
    <Svg
      width={w}
      height={h}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id="sky" x2="0%" y2="100%">
          {["#091426", "#132743", "#284565", "#906472", "#ffc28c"].map(
            (c, i) => (
              <Stop
                key={i}
                offset={[0, 0.51, 0.77, 0.93, 1][i]}
                stopColor={c}
              />
            ),
          )}
        </LinearGradient>
        <LinearGradient id="lake" x2="0%" y2="100%">
          {["#725d70", "#344059", "#111e34", "#091426"].map((c, i) => (
            <Stop key={i} offset={[0, 0.13, 0.46, 1][i]} stopColor={c} />
          ))}
        </LinearGradient>
        <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#ffd39d" stopOpacity=".65" />
          <Stop offset="1" stopColor="#fca377" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width={w} height={water + 1} fill="url(#sky)" />
      {Array.from({ length: 95 }, (_, i) => (
        <Circle
          key={i}
          cx={w * rand()}
          cy={h * 0.66 * rand()}
          r={rand() * 0.95 + 0.25}
          fill="#fff4df"
          opacity={0.15 + rand() * 0.56}
        />
      ))}
      <Ellipse cx={x} cy={y} rx={r * 6} ry={r * 6} fill="url(#halo)" />
      <Circle cx={x} cy={y} r={r} fill="#ffe1af" />
      <Path d={ridge(0.722, 0.05, 0)} fill="#514e66" />
      <Path d={ridge(0.741, 0.04, 2)} fill="#303d58" />
      <Path d={ridge(0.759, 0.025, 3, true)} fill="#14263e" />
      <Rect y={water} width={w} height={h - water} fill="url(#lake)" />
      <Path d={glints} stroke="#ffcc93" strokeOpacity=".47" strokeWidth=".85" />
      <Path
        d={`M0 ${water - 5} l${w * 0.44} 8 -${w * 0.26} 3 ${w * 0.13} 5 -${w * 0.31} 8Z M${w} ${water - 3} l-${w * 0.17} 7 ${w * 0.17} 3Z`}
        fill="#12243b"
      />
    </Svg>
  );
});
