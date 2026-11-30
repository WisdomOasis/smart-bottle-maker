import test from "node:test";
import assert from "node:assert/strict";

import { guideHoleRadiusForTarget } from "../src/utils/guideTargetRect.ts";

test("picks coachmark hole radii by spotlight target", () => {
  assert.equal(guideHoleRadiusForTarget("guide-feeding"), 22);
  assert.equal(guideHoleRadiusForTarget("guide-smart-prep"), 100);
  assert.equal(guideHoleRadiusForTarget("guide-gauge"), 28);
  assert.equal(guideHoleRadiusForTarget("guide-actions"), 28);
  assert.equal(guideHoleRadiusForTarget("guide-care"), 28);
  assert.equal(guideHoleRadiusForTarget("guide-formula"), 16);
  assert.equal(guideHoleRadiusForTarget(null), 16);
});
