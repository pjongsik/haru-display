import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from "react-native";
import * as Picker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import * as FS from "expo-file-system/legacy";
import Feather from "@expo/vector-icons/Feather";
import Scenery from "./Scenery";
import { presets, contrast } from "./palette";

export const defaultTheme = {
  mode: "sky",
  bg: "#101E33",
  fg: "#FFF7EA",
  tint: 55,
};
const web = Platform.OS === "web";
function photoUri(file) {
  return web ? file : FS.documentDirectory + file;
}
const swatches = [
  "#000000",
  "#FFFFFF",
  "#101928",
  "#FFD9A3",
  "#FFF4DE",
  "#C9FFDF",
  "#EDE6FF",
  "#0C382F",
  "#372058",
  "#411C2A",
  "#86CAFF",
  "#FF97A1",
];

export const Backdrop = React.memo(function Backdrop({ theme, w, h }) {
  const { mode, photo, bg, fg, tint } = theme;
  if (mode === "sky")
    return (
      <>
        <Scenery w={w} h={h} />
        {contrast(fg, "#FFFFFF") > contrast(fg, "#101E33") && (
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: "#ffffffaf" }]}
          />
        )}
      </>
    );
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: bg }]}
    >
      {mode === "photo" && photo && (
        <Image
          resizeMode="cover"
          resizeMethod="resize"
          source={{ uri: photoUri(photo) }}
          style={[
            StyleSheet.absoluteFill,
            { width: "100%", height: "100%", opacity: 1 - tint / 100 },
          ]}
        />
      )}
    </View>
  );
});
const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  label: { fontWeight: "600", fontSize: 16, color: "#fff7ea" },
  note: { fontSize: 13, color: "#b5c5da", lineHeight: 20 },
  btn: {
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: "#273951",
  },
  tile: {
    width: "31%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    height: 64,
    borderWidth: 1,
    borderColor: "#ffffff30",
  },
});
function Button({ title, selected, onPress, disabled }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[s.btn, selected && { backgroundColor: "#ffda9f" }]}
    >
      <Text style={{ color: selected ? "#101e33" : "white" }}>{title}</Text>
    </Pressable>
  );
}
function Color({ title, value, onChange }) {
  const [draft, set] = useState(value.slice(1));
  React.useEffect(() => set(value.slice(1)), [value]);
  return (
    <View style={{ gap: 10 }}>
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text style={s.label}>{title}</Text>
        <View
          style={[
            s.row,
            {
              backgroundColor: "#24364f",
              borderRadius: 10,
              paddingHorizontal: 10,
            },
          ]}
        >
          <View
            style={{
              width: 17,
              height: 17,
              borderRadius: 5,
              backgroundColor: value,
            }}
          />
          <Text style={s.note}>#</Text>
          <TextInput
            accessibilityLabel={title + " 코드"}
            autoCapitalize="characters"
            autoCorrect={false}
            style={{ color: "white", width: 78, paddingVertical: 10 }}
            maxLength={7}
            value={draft}
            onChangeText={(raw) => {
              const v = raw
                .replace(/[^0-9a-f]/gi, "")
                .toUpperCase()
                .slice(0, 6);
              set(v);
              if (v.length === 6) onChange("#" + v);
            }}
            onBlur={() => set(value.slice(1))}
          />
        </View>
      </View>
      <View style={s.row}>
        {swatches.map((c) => (
          <Pressable
            key={c}
            accessibilityLabel={title + " " + c}
            onPress={() => onChange(c)}
            style={{
              backgroundColor: c,
              width: 36,
              height: 36,
              borderRadius: 18,
              borderColor: "#ffffff55",
              borderWidth: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {c === value && (
              <Feather
                name="check"
                size={18}
                color={contrast(c, "#FFFFFF") > 4.5 ? "white" : "black"}
              />
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export default function Appearance({ theme, change, sample }) {
  const [width, measure] = useState(280),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const { mode, photo, bg, fg, tint } = theme;
  const update = (patch) => change({ ...theme, ...patch });
  function discard(file) {
    if (!web && /^haru-bg-\d+\.jpg$/.test(file))
      FS.deleteAsync(photoUri(file), { idempotent: true }).catch(() => {});
  }
  async function choose() {
    wait(true);
    warn("");
    try {
      const result = await Picker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
      });
      if (result.canceled) return;
      const { uri, width, height } = result.assets[0];
      const resize =
        Math.max(width, height) > 1920
          ? [{ resize: width > height ? { width: 1920 } : { height: 1920 } }]
          : [];
      const image = await manipulateAsync(uri, resize, {
        format: SaveFormat.JPEG,
        compress: 0.82,
        base64: web,
      });
      const file = web
        ? "data:image/jpeg;base64," + image.base64
        : "haru-bg-" + Date.now() + ".jpg";
      if (!web) await FS.copyAsync({ from: image.uri, to: photoUri(file) });
      update({ mode: "photo", photo: file });
      if (photo !== file) discard(photo);
    } catch {
      warn("사진을 열 수 없습니다. 다른 사진을 선택해 주세요.");
    } finally {
      wait(false);
    }
  }
  const ratio = contrast(bg, fg);
  return (
    <View style={{ gap: 18 }}>
      <View
        onLayout={(e) => measure(e.nativeEvent.layout.width)}
        style={{
          height: 144,
          borderRadius: 16,
          overflow: "hidden",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Backdrop theme={theme} w={width} h={144} />
        <Text
          numberOfLines={2}
          style={{
            fontSize: 19,
            lineHeight: 29,
            textAlign: "center",
            color: fg,
            paddingHorizontal: 18,
          }}
        >
          {sample.text}
        </Text>
        <Text
          numberOfLines={1}
          style={{ marginTop: 8, color: fg, fontSize: 13 }}
        >
          {sample.by}
        </Text>
      </View>
      <View style={s.row}>
        <Button
          title="밤하늘"
          selected={mode === "sky"}
          onPress={() => update({ ...defaultTheme })}
        />
        <Button
          title="단색"
          selected={mode === "solid"}
          onPress={() => update({ mode: "solid" })}
        />
        <Button
          title={busy ? "준비 중…" : "사진 선택"}
          disabled={busy}
          selected={mode === "photo"}
          onPress={choose}
        />
      </View>
      {!!error && <Text style={{ color: "#ffb898" }}>{error}</Text>}
      {!!photo && (
        <View style={s.row}>
          {mode !== "photo" && (
            <Button
              title="내 사진 적용"
              onPress={() => update({ mode: "photo" })}
            />
          )}
          <Button
            title="배경 사진 지우기"
            onPress={() => {
              update({ photo: null, mode: mode === "photo" ? "solid" : mode });
              discard(photo);
            }}
          />
        </View>
      )}
      {mode === "photo" && (
        <View style={{ gap: 10 }}>
          <Text style={s.label}>사진 위 배경색 농도</Text>
          <View style={s.row}>
            {[0, 30, 55, 80].map((n) => (
              <Button
                key={n}
                title={n + "%"}
                selected={tint === n}
                onPress={() => update({ tint: n })}
              />
            ))}
          </View>
        </View>
      )}
      <View style={{ gap: 10 }}>
        <Text style={s.label}>추천 색상 조합</Text>
        <View style={s.row}>
          {presets.map(([label, b, f]) => (
            <Pressable
              key={label}
              accessibilityLabel={label}
              onPress={() =>
                update({
                  mode: mode === "photo" ? "photo" : "solid",
                  bg: b,
                  fg: f,
                })
              }
              style={[s.tile, { backgroundColor: b }]}
            >
              <Text style={{ color: f, fontSize: 21, fontWeight: "600" }}>
                가
              </Text>
              <Text style={{ color: f, fontSize: 13 }}>
                {label}
                {bg === b && fg === f ? " ✓" : ""}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.note}>
          색상 원을 누르거나 6자리 색상 코드를 입력하세요. 변경한 설정은 바로
          저장됩니다.
        </Text>
      </View>
      <Color
        title="배경색"
        value={bg}
        onChange={(bg) =>
          update({ bg, mode: mode === "photo" ? "photo" : "solid" })
        }
      />
      <Color title="글자색" value={fg} onChange={(fg) => update({ fg })} />
      {mode !== "sky" && (
        <Text style={[s.note, ratio < 4.5 && { color: "#ffb898" }]}>
          색상 대비 {ratio.toFixed(1)}:1
          {ratio < 4.5
            ? " · 대비가 낮습니다. 더 밝거나 어두운 글자색을 선택하세요."
            : ""}
          {mode === "photo" ? "  사진에 따라 실제 대비가 달라집니다." : ""}
        </Text>
      )}
      <Button title="기본 테마로 복원" onPress={() => update(defaultTheme)} />
    </View>
  );
}
