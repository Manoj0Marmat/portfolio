export const scenes = {
  sun: "Sunshine",
  heat: "Dry summer",
  cloud: "Clouds",
  fog: "Mist",
  rain: "Rain",
  storm: "Storm",
  snow: "Snow",
  winter: "Winter wind",
  autumn: "Autumn leaves",
  spring: "Spring petals",
  night: "Starlight",
} as const;
export type Scene = keyof typeof scenes;
export type Conditions = {
  weather_code: number;
  is_day: number;
  temperature_2m: number;
  wind_speed_10m: number;
  relative_humidity_2m: number;
  time: string;
};
export function sceneFor(c: Conditions, lat: number): Scene | null {
  if (
    !c ||
    ![
      c.weather_code,
      c.is_day,
      c.temperature_2m,
      c.wind_speed_10m,
      c.relative_humidity_2m,
    ].every(Number.isFinite) ||
    typeof c.time !== "string"
  )
    return null;
  const code = c.weather_code,
    t = c.temperature_2m;
  const hour = Number(c.time.slice(11, 13));
  const month = ((Number(c.time.slice(5, 7)) - 1 + (lat < 0 ? 6 : 0)) % 12) + 1;
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 51 && code <= 82) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (t <= 6 || (t <= 13 && c.wind_speed_10m >= 22)) return "winter";
  if (code === 3) return "cloud";
  if (!c.is_day) return "night";
  if (
    code < 2 &&
    hour >= 10 &&
    hour < 17 &&
    (t >= 33 || (t >= 27 && c.relative_humidity_2m < 45))
  )
    return "heat";
  if (month >= 9 && month <= 11 && Math.abs(lat) > 23 && t < 23)
    return "autumn";
  if (c.wind_speed_10m >= 28) return "winter";
  if (month >= 3 && month <= 5 && Math.abs(lat) > 23 && t < 25) return "spring";
  return code === 2 ? "cloud" : "sun";
}
// In Local weather mode the sky follows the page theme, which can differ from
// the real daylight (a chosen theme, or Night forced by a dark-mode extension):
// a Night page shows the stars instead of a sun (sun and heat both draw one),
// a Day page shows the sun instead of the stars. A picked scene stays as picked.
export function skyFor(
  mode: Scene | "auto" | "off",
  scene: Scene | "off",
  day: boolean,
): Scene | "off" {
  if (mode !== "auto") return scene;
  if (!day && (scene === "sun" || scene === "heat")) return "night";
  if (day && scene === "night") return "sun";
  return scene;
}
export function coarse(value: string | null, max: number) {
  if (!value?.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= max
    ? Math.round(n * 5) / 5
    : null;
}
