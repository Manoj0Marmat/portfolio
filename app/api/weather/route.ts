import { coarse, sceneFor, type Scene } from "@/lib/weather";

function result(scene: Scene | null, daylight: boolean | null = null) {
  return Response.json(
    { scene, daylight },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function GET(request: Request) {
  const lat = coarse(request.headers.get("x-vercel-ip-latitude"), 90);
  const lon = coarse(request.headers.get("x-vercel-ip-longitude"), 180);
  if (lat === null || lon === null) return result(null);
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    timezone: "auto",
    current:
      "weather_code,is_day,temperature_2m,relative_humidity_2m,wind_speed_10m",
  });
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?" + params,
      { next: { revalidate: 900 }, signal: AbortSignal.timeout(4500) },
    );
    if (!response.ok) return result(null);
    const { current } = await response.json();
    const scene = sceneFor(current, lat);
    return result(scene, scene ? current.is_day === 1 : null);
  } catch {
    return result(null);
  }
}
