import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { Guild } from "discord.js";
import Server from "../../src/lib/server";
import { SettingProvider } from "../../src/lib/provider";
import Makibot from "../../src/Makibot";

function mockSettingProvider<T>(returns?: T) {
  const get = mock.fn<(...args: unknown[]) => T | undefined>(() => returns);
  const fakeSettingProvider = {
    get,
    set: mock.fn(async () => returns),
    remove: mock.fn(async () => undefined),
  };
  return {
    provider: fakeSettingProvider as unknown as SettingProvider,
    get,
  };
}

describe("Server", () => {
  const provider = mockSettingProvider(10);
  const fakeClient = {
    provider: provider.provider,
  } as Makibot;
  const fakeGuild = {
    id: "g112233",
    client: fakeClient,
  } as unknown as Guild;
  describe("#tagbag", () => {
    it("can be used to bind tags to a server", async () => {
      const server = new Server(fakeGuild);
      assert.equal(await server.tagbag.tag("users").get(5), 10);
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, ["g112233", "g112233:users", 5]);
    });
  });
});
