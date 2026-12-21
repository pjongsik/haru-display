const test = require("node:test");
const assert = require("node:assert/strict");
const { clock, elapsed, condition } = require("../logic");
test("12시간제 자정과 정오, 24시간제", () => {
  const time = (h) => new Date(2026, 11, 17, h, 5, 9);
  assert.deepEqual(clock(time(0), false), ["오전", "12:05", "09"]);
  assert.deepEqual(clock(time(12), false), ["오후", "12:05", "09"]);
  assert.deepEqual(clock(time(23), true), ["", "23:05", "09"]);
});
test("스톱워치 한 시간과 하루 경계", () => {
  assert.equal(elapsed(3599999), "00:59:59");
  assert.equal(elapsed(3600000), "01:00:00");
  assert.equal(elapsed(86400000), "24:00:00");
});
test("날씨 코드와 밤 아이콘", () => {
  assert.deepEqual(condition(0, 0), ["moon", "맑음"]);
  assert.equal(condition(85, 1)[1], "눈");
  assert.equal(condition(61, 1)[1], "비");
  assert.equal(condition(95, 1)[1], "뇌우");
});
