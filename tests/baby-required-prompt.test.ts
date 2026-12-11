import test from "node:test";
import assert from "node:assert/strict";

import { shouldPromptForBaby } from "../src/utils/babyRequiredPrompt.ts";

const base = {
  action: "milk" as const,
  homeId: "home-1",
  deviceId: "dev-1",
  hasValidFeedingContext: false,
  skipped: false,
};

test("prompts before making milk when no baby is linked", () => {
  assert.equal(shouldPromptForBaby(base), true);
});

test("does not prompt once a baby is linked or the user skipped", () => {
  assert.equal(
    shouldPromptForBaby({ ...base, hasValidFeedingContext: true }),
    false
  );
  assert.equal(shouldPromptForBaby({ ...base, skipped: true }), false);
});

test("does not prompt for Water Only or Powder Only", () => {
  assert.equal(shouldPromptForBaby({ ...base, action: "water" }), false);
  assert.equal(shouldPromptForBaby({ ...base, action: "powder" }), false);
});

test("does not prompt while home or device context is still loading", () => {
  assert.equal(shouldPromptForBaby({ ...base, homeId: "" }), false);
  assert.equal(shouldPromptForBaby({ ...base, deviceId: "" }), false);
});
