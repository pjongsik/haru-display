import React, { useState, useEffect } from "react";
import { AppState, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import * as Location from "expo-location";
import { condition } from "./logic";

export const places = {
  서울: [37.57, 126.98],
  부산: [35.18, 129.08],
  인천: [37.46, 126.71],
  수원: [37.26, 127.03],
  대구: [35.87, 128.6],
  대전: [36.35, 127.38],
  광주: [35.16, 126.85],
  울산: [35.54, 129.31],
  제주: [33.5, 126.53],
  "현재 위치": null,
};
export default function Weather({ place, fg, accent }) {
  const [data, set] = useState(null);
  useEffect(() => {
    let id = 0,
      last = 0;
    async function update() {
      const token = ++id;
      last = Date.now();
      let timer;
      try {
        let coords = places[place];
        if (!coords) {
          if (!(await Location.requestForegroundPermissionsAsync()).granted)
            throw Error("위치 권한 필요");
          const { coords: c } = await Promise.race([
            Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Low,
            }),
            new Promise((_, reject) => {
              timer = setTimeout(() => reject(Error("위치 확인 실패")), 15000);
            }),
          ]);
          clearTimeout(timer);
          coords = [c.latitude, c.longitude].map((n) => n.toFixed(2));
        }
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), 12000);
        const response = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=" +
            coords[0] +
            "&longitude=" +
            coords[1] +
            "&current=temperature_2m,weather_code,is_day",
          { signal: controller.signal },
        );
        const { current: c } = await response.json();
        if (
          !Number.isFinite(c?.temperature_2m) ||
          !Number.isFinite(c.weather_code)
        )
          throw Error();
        const [icon, label] = condition(c.weather_code, c.is_day);
        if (token === id)
          set([icon, Math.round(c.temperature_2m) + "° " + label]);
      } catch (e) {
        if (token === id)
          set([
            "cloud-off",
            e.message?.startsWith("위치 ") ? e.message : "날씨 연결 실패",
          ]);
      } finally {
        clearTimeout(timer);
      }
    }
    const refresh = () => {
      if (Date.now() - last >= 1800000) update();
    };
    update();
    const interval = setInterval(refresh, 1800000);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") refresh();
    });
    return () => {
      id++;
      clearInterval(interval);
      sub.remove();
    };
  }, [place]);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
      <Feather name={data?.[0] || "cloud"} color={accent} size={21} />
      <View>
        <Text style={{ color: fg, fontSize: 13 }}>
          {data?.[1] || "확인 중"}
        </Text>
        <Text style={{ color: fg, fontSize: 11, marginTop: 3 }}>{place}</Text>
      </View>
    </View>
  );
}
