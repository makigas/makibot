import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";

import { SettingProvider } from "../../src/lib/provider";
import { Guild } from "discord.js";

import TagBag from "../../src/lib/tagbag";

function mockSettingProvider<T>(returns?: T) {
  const get = mock.fn<(...args: unknown[]) => Promise<T | undefined>>(async () => returns);
  const set = mock.fn<(...args: unknown[]) => Promise<T | undefined>>(async () => returns);
  const fakeSettingProvider = {
    get,
    set,
    remove: mock.fn(async () => undefined),
  };
  return {
    provider: fakeSettingProvider as unknown as SettingProvider,
    get,
    set,
  };
}

const guild = {
  id: "1122334455",
} as Guild;

describe("TagBag", () => {
  describe("#tag", () => {
    it("can be used to access a tag bound to the snowflake", async () => {
      const provider = mockSettingProvider(5);
      const bag = new TagBag(provider.provider, "12345678901234567890");
      assert.equal(await bag.tag("foobar").get("default"), 5);
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, [
        "global",
        "12345678901234567890:foobar",
        "default",
      ]);
    });

    it("memoizes tags but still allows accessing them multiple times", async () => {
      const provider = mockSettingProvider(5);
      const bag = new TagBag(provider.provider, "12345678901234567890");
      assert.equal(await bag.tag("foobar").get("default"), 5);
      assert.equal(await bag.tag("foobar").get("newDefault"), 5);
      assert.equal(provider.get.mock.callCount(), 2);
      assert.deepEqual(provider.get.mock.calls[0].arguments, [
        "global",
        "12345678901234567890:foobar",
        "default",
      ]);
      assert.deepEqual(provider.get.mock.calls[1].arguments, [
        "global",
        "12345678901234567890:foobar",
        "newDefault",
      ]);
    });

    it("can modify the value of a tag", async () => {
      const provider = mockSettingProvider(5);
      const bag = new TagBag(provider.provider, "12345678901234567890");
      assert.equal(await bag.tag("foobar").get("default"), 5);
      await bag.tag("foobar").set(10);
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, [
        "global",
        "12345678901234567890:foobar",
        "default",
      ]);
      assert.equal(provider.set.mock.callCount(), 1);
      assert.deepEqual(provider.set.mock.calls[0].arguments, [
        "global",
        "12345678901234567890:foobar",
        10,
      ]);
    });

    it("can be used to access a tag bound to a specific guild", async () => {
      const provider = mockSettingProvider(5);
      const bag = new TagBag(provider.provider, "12345678901234567890", guild);
      assert.equal(await bag.tag("foobar").get("default"), 5);
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, [
        "1122334455",
        "12345678901234567890:foobar",
        "default",
      ]);
    });
  });
});
