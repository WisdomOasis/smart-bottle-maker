import test from "node:test";
import assert from "node:assert/strict";

import { ellipsizeDisplayText } from "../src/utils/ellipsizeDisplayText.ts";

test("leaves short labels unchanged", () => {
  assert.equal(
    ellipsizeDisplayText("Aptamil / Pronutra / 1", 36),
    "Aptamil / Pronutra / 1"
  );
});

test("truncates long CJK labels with ellipsis within the unit budget", () => {
  const label =
    "超長品牌名稱測試用配方系列名稱更多文字 / 超長系列 / 階段名稱也非常非常長";
  const result = ellipsizeDisplayText(label, 20);
  assert.ok(result.endsWith("..."));
  assert.ok(result.length < label.length);
});

test("counts ASCII more cheaply than CJK so latin fits more characters", () => {
  const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const cjk = "一二三四五六七八九十一二三四五六七八九十";
  const latinResult = ellipsizeDisplayText(latin, 10);
  const cjkResult = ellipsizeDisplayText(cjk, 10);
  assert.ok(latinResult.length > cjkResult.length);
});
