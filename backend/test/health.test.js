const test = require("node:test");
const assert = require("node:assert/strict");
const { healthPayload } = require("../config/health");

test("health reports 503 while the database is still connecting", () => {
  const { status, body } = healthPayload(2);
  assert.equal(status, 503);
  assert.equal(body.success, false);
  assert.equal(body.database, "starting");
});

test("health reports 200 once the database is connected", () => {
  const { status, body } = healthPayload(1);
  assert.equal(status, 200);
  assert.equal(body.success, true);
  assert.equal(body.database, "connected");
});
