import test from "node:test";
import assert from "node:assert/strict";
import { opening, withOpening } from "../lib/opening.ts";
import { formats, mediaPath, validMedia } from "../lib/media.ts";
test("default recording is editable and never duplicated", () => {
  assert.deepEqual(withOpening([]), [opening]);
  const edit = { ...opening, title: "Updated", sortOrder: 2 };
  const added = { ...opening, id: "other", sortOrder: 1 };
  assert.deepEqual(withOpening([edit, added]), [added, edit]);
  assert.deepEqual(
    withOpening([{ ...edit, published: false }]).filter((t) => t.published),
    [],
  );
});
test("music and photo upload paths are accepted by the media route", () => {
  for (const type of Object.keys(formats))
    assert.ok(validMedia(mediaPath(type)));
  assert.throws(() => mediaPath("text/html"));
  assert.equal(validMedia("../image.jpg"), false);
});
