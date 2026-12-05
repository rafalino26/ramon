const { test } = require("node:test");
const assert = require("node:assert/strict");
const { isChristmasSeason, christmasSeason } = require("../.test-build/seasonal");

test("Christmas atmosphere starts and ends at the configured Jakarta dates", () => {
  const start = Date.parse(christmasSeason.startsAt);
  const end = Date.parse(christmasSeason.endsAt);
  assert.equal(isChristmasSeason(start - 1), false);
  assert.equal(isChristmasSeason(start), true);
  assert.equal(isChristmasSeason(end - 1), true);
  assert.equal(isChristmasSeason(end), false);
  christmasSeason.enabled = false;
  try { assert.equal(isChristmasSeason(start), false); }
  finally { christmasSeason.enabled = true; }
});
