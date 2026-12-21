import test from "node:test";
import assert from "node:assert/strict";

import {
  BAR_CYCLE,
  DOCK_CYCLE,
  OZI_ASSETS,
  poseForFace,
  reactionFor,
  sizeScale,
  sleepDelayMs,
  walkingDurationMs,
} from "../src/ozi-model.mjs";

test("OZI maps the companion faces to the supplied artwork", () => {
  assert.equal(poseForFace("neutral"), "idle");
  assert.equal(poseForFace("happy"), "happy");
  assert.equal(OZI_ASSETS.idle, OZI_ASSETS.happy);
  assert.equal(poseForFace("love"), "winking");
  assert.equal(poseForFace("sad"), "disappointed");
  assert.equal(poseForFace("sleep"), "sleeping");
});

test("OZI hover thinks without hopping and click winks with two hops", () => {
  assert.deepEqual(reactionFor("hover", "normal"), { pose: "thinking", hops: 0, durationMs: 500 });
  assert.deepEqual(reactionFor("click", "normal"), { pose: "winking", hops: 2, durationMs: 1340 });
});

test("low reactions suppress pointer response and high currently matches normal", () => {
  assert.equal(reactionFor("hover", "low"), null);
  assert.equal(reactionFor("click", "low"), null);
  assert.deepEqual(reactionFor("click", "high"), reactionFor("click", "normal"));
});

test("OZI size and sleep settings are clamped to supported values", () => {
  assert.equal(sizeScale("small"), 0.75);
  assert.equal(sizeScale("medium"), 1);
  assert.equal(sizeScale("large"), 1.35);
  assert.equal(sleepDelayMs(1), 300_000);
  assert.equal(sleepDelayMs(90), 3_600_000);
});

test("dock and bar routines keep their signature rest and workout acts", () => {
  assert.equal(DOCK_CYCLE.filter(({ type }) => type === "workout").length, 1);
  assert.ok(DOCK_CYCLE.filter(({ type }) => type === "rest").length >= 5);
  assert.equal(BAR_CYCLE.filter(({ type }) => type === "workout").length, 1);
  assert.deepEqual(BAR_CYCLE.slice(-2).map(({ type }) => type), ["walk-home", "rest"]);
});

test("walking timing uses the companion speed and bounds", () => {
  assert.equal(walkingDurationMs(200), 3636);
  assert.equal(walkingDurationMs(1), 1200);
  assert.equal(walkingDurationMs(10_000), 8000);
});
