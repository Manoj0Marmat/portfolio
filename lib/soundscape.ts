import type { Scene } from "./weather";
import type { Track } from "./db/schema";
const score: Record<Scene, [string, string, number]> = {
  sun: ["sunrise", "Morning light", 100],
  heat: ["sunrise", "Amber fields", 89],
  rain: ["rain", "Window rain", 96],
  storm: ["rain", "Distant thunder", 84],
  snow: ["snow", "First snow", 99],
  winter: ["snow", "Cold air", 87],
  spring: ["sunrise", "Petal drift", 105],
  autumn: ["rain", "Fallen leaves", 91],
  fog: ["stars", "Pale mist", 94],
  cloud: ["rain", "Soft skies", 103],
  night: ["stars", "After dark", 90],
};
export function soundscape(scene: Scene, hour: number): Track {
  const dark = hour < 6 || hour >= 20;
  const [part, title, speed] = score[scene];
  const rate = speed + (dark ? -8 : hour < 10 ? 2 : hour >= 17 ? -4 : 0);
  const file =
    dark && ["sun", "heat", "cloud", "spring"].includes(scene) ? "stars" : part;
  return {
    id: "weather-" + scene + "-" + rate,
    title: file !== part ? "Moonlight" : title,
    artist: "Weather radio",
    album: null,
    audioUrl: "/soundscapes/" + file + ".mp3",
    coverUrl: null,
    durationSec: null,
    license: "Original instrumental",
    licenseUrl: null,
    attribution: null,
    published: true,
    sortOrder: 0,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  };
}
