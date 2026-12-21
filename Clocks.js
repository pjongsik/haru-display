import React from "react";
import { View, Text, Pressable } from "react-native";
import Svg, { Circle, Line, Text as Label } from "react-native-svg";
import { clock, elapsed } from "./logic";

export default function Clocks({
  fg: white,
  accent: gold,
  bg,
  kind,
  full,
  now,
  size,
  height,
  watch,
  setWatch,
}) {
  const [period, time, sec] = clock(now, full);
  const ms = watch.ms + (watch.start ? Math.max(0, now - watch.start) : 0);
  const numbers = {
    color: white,
    fontVariant: ["tabular-nums"],
    fontWeight: "300",
    fontSize: Math.min(size * 0.25, height * 0.47),
  };
  if (kind === 1) {
    const side = Math.min(height * 0.91, size * 0.8, 420);
    return (
      <Svg width={side} height={side} viewBox="0 0 240 240">
        <Circle
          cx="120"
          cy="120"
          r="118"
          stroke={white + "66"}
          fill={bg + "bb"}
        />
        {Array.from({ length: 60 }, (_, i) => (
          <Line
            key={i}
            x1="0"
            x2="0"
            y1="110"
            y2={i % 5 ? 107 : 101}
            transform={`translate(120 120) rotate(${i * 6})`}
            stroke={i % 5 ? white + "88" : gold}
            strokeWidth={i % 5 ? 1 : 2}
          />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <Label
            key={i}
            x={120 + 86 * Math.sin((i * Math.PI) / 6)}
            y={125 - 86 * Math.cos((i * Math.PI) / 6)}
            fontSize="15"
            fill={white}
            textAnchor="middle"
          >
            {i || 12}
          </Label>
        ))}
        <Label x="120" y="166" fontSize="11" fill={gold} textAnchor="middle">
          {period + " " + time}
        </Label>
        {[
          now.getHours() * 30 + now.getMinutes() / 2,
          now.getMinutes() * 6 + now.getSeconds() / 10,
          now.getSeconds() * 6,
        ].map((a, i) => (
          <Line
            key={i}
            x1="120"
            x2="120"
            y1={i === 2 ? 136 : 126}
            y2={[70, 45, 23][i]}
            stroke={i === 2 ? gold : white}
            strokeWidth={[5, 3, 1.5][i]}
            strokeLinecap="round"
            transform={`rotate(${a} 120 120)`}
          />
        ))}
        <Circle cx="120" cy="120" r="4" fill={gold} />
      </Svg>
    );
  }
  if (kind === 2)
    return (
      <View style={{ alignItems: "center", gap: 10 }}>
        <Text
          style={[numbers, { fontSize: Math.min(size * 0.155, height * 0.35) }]}
        >
          {elapsed(ms)}
          <Text
            style={{
              color: gold,
              fontSize: Math.min(size * 0.076, height * 0.2),
            }}
          >
            .{String(Math.floor(ms / 10) % 100).padStart(2, "0")}
          </Text>
        </Text>
        <View style={{ flexDirection: "row", gap: 12 }}>
          {[
            "초기화",
            watch.start ? "일시 정지" : watch.ms ? "계속" : "시작",
          ].map((label, i) => (
            <Pressable
              key={i}
              onPress={() =>
                setWatch(
                  !i
                    ? { ms: 0, start: 0 }
                    : watch.start
                      ? { ms: watch.ms + Date.now() - watch.start, start: 0 }
                      : { ...watch, start: Date.now() },
                )
              }
              style={{
                padding: 12,
                width: 100,
                alignItems: "center",
                borderRadius: 30,
                backgroundColor: i ? "#ffda9f" : "#33455c",
              }}
            >
              <Text
                style={{ color: i ? "#102036" : "#fff7ea", fontWeight: "600" }}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  return (
    <View style={{ alignItems: "center" }}>
      {!!period && <Text style={{ color: gold, fontSize: 17 }}>{period}</Text>}
      <Text style={numbers}>
        {time}
        <Text style={{ color: gold, fontSize: numbers.fontSize * 0.46 }}>
          {" "}
          {sec}
        </Text>
      </Text>
    </View>
  );
}
