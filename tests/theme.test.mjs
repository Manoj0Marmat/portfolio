import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// The inline script in app/layout.tsx runs before React, so run its real text
// against a page with just the parts it touches.
const source = fs.readFileSync("app/layout.tsx", "utf8").match(/__html: (`[\s\S]*?`)/)[1];
const script = vm.runInNewContext(source);

function visit({ path = "/", hour = 13, theme = null, sky = null, sheets = [] } = {}) {
  let added;
  const html = { dataset: {} };
  vm.runInNewContext(script, {
    document: {
      documentElement: html,
      querySelectorAll: (selector) => sheets.filter((s) => s.matches(selector)),
    },
    location: { pathname: path },
    localStorage: { getItem: () => theme },
    sessionStorage: { getItem: () => JSON.stringify(sky) },
    Date: class extends Date { getHours() { return hour; } },
    MutationObserver: class {
      constructor(callback) { added = callback; }
      observe() {}
    },
  });
  return { light: html.dataset.light, add: (...nodes) => added([{ addedNodes: nodes }]) };
}
const style = (name) => ({
  media: "screen",
  matches: (selector) => selector.split(", ").includes(`style.${name}`),
});

test("the page theme is set before the first paint", () => {
  assert.equal(visit().light, "day");
  assert.equal(visit({ hour: 21 }).light, "night");
  assert.equal(visit({ theme: "Night" }).light, "night");
  assert.equal(visit({ hour: 21, theme: "Day" }).light, "day");
  assert.equal(visit({ sky: { daylight: false, until: Date.now() + 60000 } }).light, "night");
  assert.equal(visit({ path: "/admin/posts" }).light, undefined);
});
test("dark-mode extensions can't repaint the site", () => {
  for (const path of ["/", "/admin"]) {
    // dmm2 is Darkling's class, darkreader is Dark Reader's.
    const [early, late, reader, own] = ["dmm2", "dmm2", "darkreader", "site"].map(style);
    const page = visit({ path, sheets: [early, own] });
    page.add({ nodeType: 3 }, late, reader); // text nodes have no matches()
    for (const sheet of [early, late, reader]) assert.equal(sheet.media, "not all", path);
    assert.equal(own.media, "screen", path);
  }
});
