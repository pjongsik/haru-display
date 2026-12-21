import React, { useState } from "react";
import { View, Text } from "react-native";
import { contrast } from "./palette";

// Measure the entire block, including attribution, after native line wrapping.
function FittedText({ q, font, theme, accent, width, height, landscape }) {
  const { fg, mode } = theme;
  const photo = mode === "photo";
  const darkBacking = contrast(fg, "#000000") > contrast(fg, "#FFFFFF");
  const inset = photo ? 10 : 2;
  const available = Math.max(1, height - 2 * inset - 4);
  const lineFactor = landscape ? 1.36 : 1.52;
  const gap = Math.min(landscape ? 12 : 22, Math.floor(available * 0.075));
  const maxSize = Math.min(54, width * (landscape ? 0.066 : 0.092));
  const [tight, setTight] = useState(false);
  const text = tight ? q.text.replace(/\s*\n+\s*/g, " ") : q.text;
  const [size, resize] = useState(() =>
    Math.max(
      8,
      Math.floor(
        Math.min(
          maxSize,
          (available - gap - 22) / (lineFactor * q.text.split("\n").length),
          Math.sqrt((width * available * 0.52) / (q.text.length + 1)),
        ),
      ),
    ),
  );
  const bySize = Math.min(
    20,
    Math.max(Math.min(size, 14), Math.round(size * 0.54)),
  );
  function measure({ nativeEvent: { layout } }) {
    if (layout.height <= height - 2 || size <= 5) return;
    if (size <= 13 && !tight && q.text.includes("\n")) {
      setTight(true);
      resize(Math.min(22, Math.floor(maxSize)));
      return;
    }
    const scale = Math.sqrt(available / Math.max(1, layout.height - 2 * inset));
    resize(Math.max(5, Math.min(size - 1, Math.floor(size * scale))));
  }
  return (
    <View
      onLayout={measure}
      style={{
        width: "100%",
        flexShrink: 0,
        alignItems: "center",
        padding: inset,
        borderRadius: 16,
        backgroundColor: photo
          ? darkBacking
            ? "#00000080"
            : "#ffffff99"
          : "transparent",
      }}
    >
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: font ? "Serif" : undefined,
          color: fg,
          fontSize: size,
          lineHeight: Math.ceil(size * lineFactor),
          textAlign: "center",
          width: "100%",
          textShadowColor: mode === "sky" ? "#08162999" : "transparent",
          textShadowRadius: 5,
        }}
      >
        {text}
      </Text>
      <Text
        allowFontScaling={false}
        style={{
          marginTop: gap,
          color: accent,
          fontSize: bySize,
          lineHeight: Math.ceil(bySize * 1.4),
          textAlign: "center",
          width: "100%",
        }}
      >
        — {q.by}
      </Text>
    </View>
  );
}

export default function QuoteDisplay({
  q,
  font,
  theme,
  accent,
  landscape,
  children,
}) {
  const [box, setBox] = useState(null);
  function layout(e) {
    const { width, height } = e.nativeEvent.layout;
    setBox((prev) =>
      prev?.width === width && prev?.height === height
        ? prev
        : { width, height },
    );
  }

  const [pager, setPager] = useState(44);
  const remaining = (box?.height || 0) - (children ? pager : 0);
  const ornament = !landscape && remaining > 320 ? 54 : 0;
  const height = remaining - ornament;
  return (
    <View
      style={{
        flex: 1,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
      }}
      onLayout={layout}
    >
      {!!ornament && (
        <View style={{ height: ornament }}>
          <Text
            allowFontScaling={false}
            style={{
              color: accent,
              fontSize: 74,
              lineHeight: 80,
              fontFamily: font ? "Serif" : undefined,
            }}
          >
            “
          </Text>
        </View>
      )}
      {box && height > 0 && (
        <FittedText
          key={JSON.stringify([
            q.text,
            q.by,
            box.width,
            height,
            font,
            theme.mode,
            landscape,
          ])}
          width={box.width}
          height={height}
          q={q}
          font={font}
          theme={theme}
          accent={accent}
          landscape={landscape}
        />
      )}
      {!!children && (
        <View
          onLayout={(e) => setPager(e.nativeEvent.layout.height)}
          style={{ paddingTop: landscape ? 0 : 14 }}
        >
          {children}
        </View>
      )}
    </View>
  );
}
