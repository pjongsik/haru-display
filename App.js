import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StatusBar,
  Pressable,
  StyleSheet,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Switch,
  useWindowDimensions,
  Linking,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useFonts } from "expo-font";
import Feather from "@expo/vector-icons/Feather";
import Appearance, { Backdrop, defaultTheme } from "./Appearance";
import QuoteDisplay from "./QuoteDisplay";
import Clocks from "./Clocks";
import Weather, { places } from "./Weather";

const gold = "#ffda9f",
  ink = "#101e33",
  white = "#fff7ea",
  muted = "#b5c5da";
const { initialCollection, upgradeCollection } = require("./collection");
const initial = {
  ...initialCollection,
  theme: defaultTheme,
  mode: 0,
  kind: 0,
  full: true,
  place: "서울",
  delay: 30,
  awake: true,
  index: 0,
};
const kinds = ["전자시계", "초침시계", "스톱워치"];
const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  label: { color: white, fontWeight: "600", fontSize: 16 },
  small: { color: muted, fontSize: 13, lineHeight: 20 },
  icon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  chip: {
    borderRadius: 24,
    paddingHorizontal: 15,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#273951",
  },
  field: {
    borderRadius: 14,
    padding: 15,
    fontSize: 16,
    color: white,
    backgroundColor: "#203149",
    lineHeight: 24,
  },
  block: { gap: 12, marginTop: 24 },
  dock: {
    backgroundColor: "#0d192be6",
    borderWidth: 1,
    borderColor: "#ffffff25",
    borderRadius: 32,
    padding: 5,
  },
});
function Icon({ name, label, onPress, bg, color = white }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.icon,
        { backgroundColor: pressed ? "#52637a" : bg },
      ]}
    >
      <Feather name={name} size={21} color={color} />
    </Pressable>
  );
}
function Choices({ items, value, onSelect }) {
  return (
    <View style={[s.row, { flexWrap: "wrap" }]}>
      {items.map((item, i) => (
        <Pressable
          key={item}
          onPress={() => onSelect(i)}
          style={[s.chip, i === value && { backgroundColor: gold }]}
        >
          <Text style={{ color: i === value ? ink : white, fontSize: 14 }}>
            {item}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
function Awake() {
  useEffect(() => {
    const tag = "haru-screen";
    activateKeepAwakeAsync(tag).catch(() => {});
    return () => {
      deactivateKeepAwake(tag).catch(() => {});
    };
  }, []);
  return null;
}
function Panel({ page, setPage, p, change, inset }) {
  const scroll = React.useRef(null);
  const [editing, edit] = useState(-1),
    [draft, set] = useState({ text: "", by: "" }),
    [confirm, ask] = useState(-1);
  const close = () => setPage("");
  const text = draft.text.trim(),
    by = draft.by.trim();
  function save() {
    if (!text || !by) return;
    const quotes = p.quotes.slice();
    if (editing < 0) quotes.unshift({ text, by });
    else quotes[editing] = { text, by };
    change({ quotes, index: Math.max(0, editing), mode: 0 });
    close();
  }
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={close}
      supportedOrientations={[
        "portrait",
        "landscape",
        "landscape-left",
        "landscape-right",
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          justifyContent: "flex-end",
          alignItems: "center",
          backgroundColor: "#030a16aa",
          paddingTop: inset.top + 12,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 620,
            maxHeight: "100%",
            backgroundColor: ink,
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            paddingHorizontal: 22,
            paddingBottom: inset.bottom + 14,
          }}
        >
          <View style={[s.between, { paddingVertical: 10 }]}>
            <Text style={[s.label, { fontSize: 21 }]}>
              {page === "appearance"
                ? "배경과 글자색"
                : page === "settings"
                  ? "디스플레이 설정"
                  : editing < 0
                    ? "명언 추가"
                    : "명언 수정"}
            </Text>
            <Icon name="x" label="닫기" onPress={close} />
          </View>
          <ScrollView
            ref={scroll}
            key={page}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 20 }}
          >
            {page === "appearance" ? (
              <Appearance
                theme={p.theme}
                change={(theme) => change({ theme })}
                sample={p.quotes[p.index]}
              />
            ) : page === "settings" ? (
              <>
                <View style={s.between}>
                  <Text style={s.label}>24시간 표시</Text>
                  <Switch
                    value={p.full}
                    onValueChange={(full) => change({ full })}
                    trackColor={{ true: "#ae8548" }}
                  />
                </View>
                <View style={[s.between, { marginTop: 14 }]}>
                  <Text style={s.label}>화면 켜짐 유지</Text>
                  <Switch
                    value={p.awake}
                    onValueChange={(awake) => change({ awake })}
                    trackColor={{ true: "#ae8548" }}
                  />
                </View>
                <View style={s.block}>
                  <Pressable
                    onPress={() => setPage("appearance")}
                    style={[s.between, s.field]}
                  >
                    <View style={s.row}>
                      <Feather name="image" size={20} color={gold} />
                      <Text style={s.label}>배경과 글자색</Text>
                    </View>
                    <View style={s.row}>
                      <Text
                        style={{
                          backgroundColor: p.theme.bg,
                          color: p.theme.fg,
                          padding: 6,
                          borderRadius: 6,
                        }}
                      >
                        가
                      </Text>
                      <Feather name="chevron-right" size={18} color={muted} />
                    </View>
                  </Pressable>
                </View>
                <View style={s.block}>
                  <Text style={s.label}>시계 종류</Text>
                  <Choices
                    items={kinds}
                    value={p.kind}
                    onSelect={(kind) => change({ kind, mode: 1 })}
                  />
                </View>
                <View style={s.block}>
                  <Text style={s.label}>명언 자동 전환</Text>
                  <Choices
                    items={["끔", "10초", "30초", "1분", "5분"]}
                    value={[0, 10, 30, 60, 300].indexOf(p.delay)}
                    onSelect={(i) => change({ delay: [0, 10, 30, 60, 300][i] })}
                  />
                </View>
                <View style={s.block}>
                  <Text style={s.label}>날씨 지역</Text>
                  <Choices
                    items={[...Object.keys(places), "숨김"]}
                    value={[...Object.keys(places), "숨김"].indexOf(p.place)}
                    onSelect={(i) =>
                      change({ place: [...Object.keys(places), "숨김"][i] })
                    }
                  />
                  <Text style={s.small}>
                    현재 위치를 선택하면 대략적인 좌표를 Open-Meteo에 보내
                    날씨를 조회합니다. 30분마다 갱신됩니다.
                  </Text>
                  <Pressable
                    onPress={() => Linking.openURL("https://open-meteo.com/")}
                  >
                    <Text style={[s.small, { color: gold }]}>
                      날씨 제공 Open-Meteo ↗
                    </Text>
                  </Pressable>
                </View>
                <Pressable
                  style={[s.chip, { marginTop: 24 }]}
                  onPress={() => setPage("quotes")}
                >
                  <Text style={s.label}>명언 관리 · {p.quotes.length}개</Text>
                </Pressable>
              </>
            ) : (
              <>
                <TextInput
                  multiline
                  maxLength={240}
                  placeholder="기억하고 싶은 문장을 입력하세요"
                  placeholderTextColor={muted}
                  value={draft.text}
                  onChangeText={(v) => set({ ...draft, text: v })}
                  style={[
                    s.field,
                    { minHeight: 110, textAlignVertical: "top" },
                  ]}
                />
                <TextInput
                  maxLength={60}
                  placeholder="출처 또는 지은이"
                  placeholderTextColor={muted}
                  value={draft.by}
                  onChangeText={(v) => set({ ...draft, by: v })}
                  style={[s.field, { marginVertical: 12 }]}
                />
                <View style={s.row}>
                  {editing >= 0 && (
                    <Pressable
                      style={s.chip}
                      onPress={() => {
                        edit(-1);
                        set({ text: "", by: "" });
                      }}
                    >
                      <Text style={s.label}>취소</Text>
                    </Pressable>
                  )}
                  <Pressable
                    disabled={!text || !by}
                    onPress={save}
                    style={[
                      s.chip,
                      {
                        flex: 1,
                        backgroundColor: gold,
                        opacity: text && by ? 1 : 0.45,
                        height: 48,
                      },
                    ]}
                  >
                    <Text style={[s.label, { color: ink }]}>저장하고 표시</Text>
                  </Pressable>
                </View>
                <View style={s.block}>
                  <Text style={s.label}>저장한 명언 · {p.quotes.length}</Text>
                  {p.quotes.map((q, i) => (
                    <View
                      key={i}
                      style={[
                        s.between,
                        {
                          borderTopWidth: 1,
                          borderColor: "#ffffff18",
                          paddingVertical: 10,
                        },
                      ]}
                    >
                      <Pressable
                        style={{ flex: 1 }}
                        onPress={() => {
                          change({ mode: 0, index: i });
                          close();
                        }}
                      >
                        <Text
                          numberOfLines={2}
                          style={{ color: white, lineHeight: 23 }}
                        >
                          {q.text}
                        </Text>
                        <Text style={s.small}>{q.by}</Text>
                      </Pressable>
                      {confirm === i ? (
                        <>
                          <Pressable
                            onPress={() => {
                              change({
                                quotes: p.quotes.filter((_, n) => n !== i),
                                index: 0,
                              });
                              ask(-1);
                            }}
                          >
                            <Text style={{ color: "#ffa79a" }}>삭제 확인</Text>
                          </Pressable>
                          <Icon name="x" label="취소" onPress={() => ask(-1)} />
                        </>
                      ) : (
                        <>
                          <Icon
                            name="edit-2"
                            label="수정"
                            onPress={() => {
                              edit(i);
                              set(q);
                              ask(-1);
                              scroll.current?.scrollTo({ y: 0 });
                            }}
                          />
                          {p.quotes.length > 1 && editing < 0 && (
                            <Icon
                              name="trash-2"
                              label="삭제"
                              onPress={() => ask(i)}
                            />
                          )}
                        </>
                      )}
                    </View>
                  ))}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
function Display() {
  const { width: w, height: h } = useWindowDimensions(),
    inset = useSafeAreaInsets();
  const [font] = useFonts({
    Serif: require("@expo-google-fonts/noto-serif-kr/500Medium/NotoSerifKR_500Medium.ttf"),
  });
  const [p, set] = useState(initial),
    [ready, loaded] = useState(false),
    [error, fail] = useState(false),
    [page, setPage] = useState(""),
    [focus, hide] = useState(false);
  const [now, tick] = useState(new Date()),
    [watch, setWatch] = useState({ ms: 0, start: 0 });
  const change = (patch) => set((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    AsyncStorage.getItem("haru-v1")
      .then((raw) => {
        if (raw) set({ ...initial, ...upgradeCollection(JSON.parse(raw)) });
        loaded(true);
      })
      .catch(() => fail(true));
  }, []);
  useEffect(() => {
    if (ready)
      AsyncStorage.setItem("haru-v1", JSON.stringify(p)).catch(() =>
        fail(true),
      );
  }, [p, ready]);
  const running = !!(watch.start && p.mode && p.kind === 2 && !page);
  useEffect(() => {
    tick(new Date());
    const t = setInterval(
      () => tick(new Date()),
      running ? 50 : p.mode ? 1000 : 10000,
    );
    return () => clearInterval(t);
  }, [running, p.mode]);
  const n = p.quotes.length;
  const move = (step) =>
    set((old) => ({ ...old, index: (old.index + step + n) % n }));
  useEffect(() => {
    if (page || p.mode || !p.delay || n < 2) return;
    const t = setTimeout(() => move(1), p.delay * 1000);
    return () => clearTimeout(t);
  }, [p, page]);
  const compact = h < 500,
    space = w - inset.left - inset.right,
    size = Math.min(space, 790);
  const top = inset.top + (compact ? 2 : 14),
    bottom = inset.bottom + (compact ? 4 : 18);
  const room = h - top - bottom - 54 - (focus ? 0 : compact ? 54 : 75);
  const { fg, bg, mode: background } = p.theme;
  const accent = background === "sky" && fg === defaultTheme.fg ? gold : fg;
  const q = p.quotes[p.index];
  const landscape = space > h;
  const wideQuote = landscape || compact;
  if (!ready && !error)
    return <View style={{ flex: 1, backgroundColor: ink }} />;
  return (
    <View style={{ flex: 1, backgroundColor: ink }}>
      <StatusBar hidden />
      {p.awake && <Awake />}
      <Backdrop theme={p.theme} w={w} h={h} />
      <View
        style={{
          flex: 1,
          marginLeft: inset.left,
          marginRight: inset.right,
          paddingTop: top,
          paddingBottom: bottom,
        }}
      >
        <View
          style={[
            s.between,
            { paddingHorizontal: Math.min(40, space * 0.05), minHeight: 48 },
          ]}
        >
          <View>
            <Text
              style={{
                color: fg,
                fontSize: space < 365 ? 13 : 16,
                fontWeight: "600",
              }}
            >
              {now.getFullYear()}년 {now.getMonth() + 1}월 {now.getDate()}일
            </Text>
            <Text style={[s.small, { marginTop: 1, color: fg }]}>
              {"일월화수목금토"[now.getDay()]}요일
            </Text>
          </View>
          <View style={s.row}>
            {p.place !== "숨김" && (
              <Pressable onPress={() => setPage("settings")}>
                <Weather
                  fg={fg}
                  accent={accent}
                  key={p.place}
                  place={p.place}
                />
              </Pressable>
            )}
            {!focus && (
              <Icon
                name="settings"
                label="설정"
                bg="#101e33cc"
                onPress={() => setPage("settings")}
              />
            )}
          </View>
        </View>
        {error && (
          <Text style={{ color: gold, textAlign: "center" }}>
            기기 저장소를 사용할 수 없습니다.
          </Text>
        )}
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: p.mode ? (compact ? 0 : h * 0.105) : focus ? 44 : 0,
          }}
        >
          {!p.mode ? (
            <View
              style={{
                width: Math.min(
                  space * (wideQuote ? 0.92 : 0.86),
                  wideQuote ? 1160 : 790,
                ),
                flex: 1,
                alignItems: "center",
                paddingVertical: wideQuote ? 2 : 8,
              }}
            >
              <QuoteDisplay
                q={q}
                font={font}
                theme={p.theme}
                accent={accent}
                landscape={wideQuote}
              >
                {!focus && n > 1 && (
                  <View style={[s.row, { marginTop: 0 }]}>
                    <Icon
                      name="chevron-left"
                      label="이전 명언"
                      color={fg}
                      onPress={() => move(-1)}
                    />
                    {n <= 7 ? (
                      p.quotes.map((_, i) => (
                        <View
                          key={i}
                          style={{
                            width: i === p.index ? 17 : 5,
                            height: 5,
                            borderRadius: 4,
                            backgroundColor: i === p.index ? accent : fg + "55",
                          }}
                        />
                      ))
                    ) : (
                      <Text style={[s.small, { color: fg }]}>
                        {p.index + 1} / {n}
                      </Text>
                    )}
                    <Icon
                      name="chevron-right"
                      label="다음 명언"
                      color={fg}
                      onPress={() => move(1)}
                    />
                  </View>
                )}
              </QuoteDisplay>
            </View>
          ) : (
            <>
              <Clocks
                fg={fg}
                accent={accent}
                bg={bg}
                kind={p.kind}
                full={p.full}
                now={now}
                size={size}
                height={room - (focus ? 0 : 54)}
                watch={watch}
                setWatch={setWatch}
              />
              {!focus && (
                <View style={{ marginTop: compact ? 4 : 15 }}>
                  <Choices
                    items={kinds}
                    value={p.kind}
                    onSelect={(kind) => change({ kind })}
                  />
                </View>
              )}
            </>
          )}
        </View>
        {focus ? (
          <View style={{ position: "absolute", bottom, right: 15 }}>
            <Icon
              name="minimize"
              color={fg}
              label="메뉴 보기"
              onPress={() => hide(false)}
            />
          </View>
        ) : (
          <View
            style={[
              s.between,
              { alignSelf: "center", width: Math.min(space * 0.93, 440) },
            ]}
          >
            <Icon
              name="maximize"
              label="전체 화면"
              bg="#101e33cc"
              onPress={() => hide(true)}
            />
            <View style={[s.row, s.dock, { gap: 2 }]}>
              {["명언", "시계"].map((label, i) => (
                <Pressable
                  key={i}
                  onPress={() => change({ mode: i })}
                  style={[
                    s.row,
                    s.chip,
                    {
                      paddingHorizontal: space < 360 ? 10 : 18,
                      backgroundColor: p.mode === i ? gold : "transparent",
                    },
                  ]}
                >
                  <Feather
                    name={i ? "clock" : "book-open"}
                    size={17}
                    color={p.mode === i ? ink : muted}
                  />
                  <Text
                    style={{
                      color: p.mode === i ? ink : muted,
                      fontWeight: "600",
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Icon
              name="plus"
              label="명언 추가"
              color={gold}
              bg="#101e33cc"
              onPress={() => setPage("quotes")}
            />
          </View>
        )}
      </View>
      {!!page && (
        <Panel
          page={page}
          setPage={setPage}
          p={p}
          change={change}
          inset={inset}
        />
      )}
    </View>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Display />
    </SafeAreaProvider>
  );
}
