import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getLevelV2 } from "../../src/lib/karma";

describe("karma", () => {
  describe("#getLevelV2", () => {
    it("works for positives", () => {
      assert.equal(getLevelV2(1), 1);
      assert.equal(getLevelV2(29), 1);
      assert.equal(getLevelV2(30), 2);
      assert.equal(getLevelV2(50), 2);
      assert.equal(getLevelV2(61), 3);
      assert.equal(getLevelV2(3879), 49);
      assert.equal(getLevelV2(3890), 50);
    });

    it("works for negatives", () => {
      assert.equal(getLevelV2(-1), -1);
      assert.equal(getLevelV2(-29), -1);
      assert.equal(getLevelV2(-30), -2);
    });

    it("works for zero", () => {
      assert.equal(getLevelV2(0), 0);
    });
  });
});
