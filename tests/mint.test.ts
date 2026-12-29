import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MINT, formatLocalTime, getCountdown, getMintPhase } from "../src/lib/mint.ts";

describe("OpenSea mint schedule", () => {
  it("switches phases at each exact boundary", () => {
    assert.equal(getMintPhase(MINT.top5Start - 1), "upcoming");
    assert.equal(getMintPhase(MINT.top5Start), "top5");
    assert.equal(getMintPhase(MINT.publicStart - 1), "top5");
    assert.equal(getMintPhase(MINT.publicStart), "public");
    assert.equal(getMintPhase(MINT.end - 1), "public");
    assert.equal(getMintPhase(MINT.end), "ended");
    assert.equal(getMintPhase(MINT.end + 86400000), "ended");
  });

  it("counts down to the next transition", () => {
    assert.deepEqual(getCountdown(MINT.top5Start - 1000), { days: 0, hours: 0, minutes: 0, seconds: 1 });
    assert.deepEqual(getCountdown(MINT.top5Start), { days: 0, hours: 2, minutes: 0, seconds: 0 });
    assert.deepEqual(getCountdown(MINT.publicStart), { days: 7, hours: 0, minutes: 0, seconds: 0 });
    assert.equal(getCountdown(MINT.end), null);
  });

  it("formats dates in the given time zone", () => {
    assert.match(formatLocalTime(MINT.top5Start, "Asia/Karachi"), /Dec 29.*11:00 PM/);
    assert.match(formatLocalTime(MINT.top5Start, "America/New_York"), /Dec 29.*1:00 PM EST/);
    assert.match(formatLocalTime(MINT.top5Start, "Asia/Tokyo"), /Dec 30.*3:00 AM/);
  });
});
