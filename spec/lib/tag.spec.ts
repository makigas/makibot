import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";

import { SettingProvider } from "../../src/lib/provider";
import { Guild } from "discord.js";

import Tag from "../../src/lib/tag";

function mockSettingProvider<T>(returns?: T) {
  const get = mock.fn<(...args: unknown[]) => Promise<T | undefined>>(async () => returns);
  const set = mock.fn<(...args: unknown[]) => Promise<T | undefined>>(async () => returns);
  const remove = mock.fn<(...args: unknown[]) => Promise<void>>(async () => undefined);
  const fakeSettingProvider = {
    get,
    set,
    remove,
  };
  return {
    provider: fakeSettingProvider as unknown as SettingProvider,
    get,
    set,
    remove,
  };
}

describe("Tag", () => {
  const guild = { id: "1122334455" };

  describe("#get", () => {
    it("retrieves a global setting", async () => {
      const provider = mockSettingProvider("myValue");
      const tag = new Tag(provider.provider, "myKey");
      assert.equal(await tag.get("defaultValue"), "myValue");
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, ["global", "myKey", "defaultValue"]);
    });

    it("retrieves a local setting", async () => {
      const provider = mockSettingProvider("myValue");
      const tag = new Tag(provider.provider, "myKey", guild as Guild);
      assert.equal(await tag.get("defaultValue"), "myValue");
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, [
        "1122334455",
        "myKey",
        "defaultValue",
      ]);
    });
  });
  describe("#set", () => {
    it("updates a global setting", async () => {
      const provider = mockSettingProvider();

      const tag = new Tag(provider.provider, "myKey");
      await tag.set("fooBar");
      assert.equal(provider.set.mock.callCount(), 1);
      assert.deepEqual(provider.set.mock.calls[0].arguments, ["global", "myKey", "fooBar"]);
    });

    it("updates a local setting", async () => {
      const provider = mockSettingProvider();

      const tag = new Tag(provider.provider, "myKey", guild as Guild);
      await tag.set("fooBar");
      assert.equal(provider.set.mock.callCount(), 1);
      assert.deepEqual(provider.set.mock.calls[0].arguments, ["1122334455", "myKey", "fooBar"]);
    });
  });

  describe("#delete", () => {
    it("deletes a global setting", async () => {
      const provider = mockSettingProvider();

      const tag = new Tag(provider.provider, "myKey");
      await tag.delete();
      assert.equal(provider.remove.mock.callCount(), 1);
      assert.deepEqual(provider.remove.mock.calls[0].arguments, ["global", "myKey"]);
    });

    it("deletes a local setting", async () => {
      const provider = mockSettingProvider();

      const tag = new Tag(provider.provider, "myKey", guild as Guild);
      await tag.delete();
      assert.equal(provider.remove.mock.callCount(), 1);
      assert.deepEqual(provider.remove.mock.calls[0].arguments, ["1122334455", "myKey"]);
    });
  });
});
