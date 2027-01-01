import test from "node:test";
import assert from "node:assert/strict";
import { sceneFor, coarse, scenes, skyFor } from "../lib/weather.ts";
import { soundscape } from "../lib/soundscape.ts";
import { instagram, galleryUrl } from "../lib/gallery.ts";
import { existsSync } from "node:fs";
test("weather mapping", () => {
  const c = {
    time: "2026-06-01T13:00",
    temperature_2m: 35,
    weather_code: 0,
    is_day: 1,
    wind_speed_10m: 8,
    relative_humidity_2m: 40,
  };
  for (const [code, expected] of [
    [0, "heat"],
    [61, "rain"],
    [85, "snow"],
    [95, "storm"],
    [45, "fog"],
    [3, "cloud"],
  ])
    assert.equal(sceneFor({ ...c, weather_code: code }, 19), expected);
  assert.equal(sceneFor({ ...c, is_day: 0 }, 19), "night");
  assert.equal(coarse(null, 90), null);
  assert.equal(coarse("18.91", 90), 19);
  for (const name of Object.keys(scenes))
    for (const h of [4, 10, 18])
      assert.ok(existsSync("public" + soundscape(name, h).audioUrl));
});
test("the sky follows the page theme in Local weather mode", () => {
  // sun and heat both draw the sun disc (Weather.module.css).
  for (const scene of Object.keys(scenes)) {
    assert.ok(!["sun", "heat"].includes(skyFor("auto", scene, false)), `${scene} on a Night page`);
    assert.notEqual(skyFor("auto", scene, true), "night", `${scene} on a Day page`);
    assert.equal(skyFor(scene, scene, false), scene, `${scene} picked by hand`);
  }
  assert.equal(skyFor("auto", "heat", false), "night");
  assert.equal(skyFor("off", "off", true), "off");
});
test("canonical gallery URLs", () => {
  assert.equal(
    instagram("https://www.instagram.com/reel/Abc_9/?igsh=ignore").embed,
    "https://www.instagram.com/reel/Abc_9/embed/",
  );
  assert.equal(instagram("https://instagram.com.evil.com/p/ABC/"), null);
  assert.equal(instagram("https://instagram.com/profile/"), null);
  assert.equal(
    galleryUrl("/api/media/test.mp4", "video"),
    "/api/media/test.mp4",
  );
  assert.equal(galleryUrl("https://instagram.com/p/Abc/", "photo"), null);
});
