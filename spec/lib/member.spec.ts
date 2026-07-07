import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { Guild, GuildMember } from "discord.js";
import Member from "../../src/lib/member";
import { SettingProvider } from "../../src/lib/provider";
import Makibot from "../../src/Makibot";

function mockSettingProvider<T>(returns?: T) {
  const get = mock.fn<(...args: unknown[]) => Promise<T | undefined>>(async () => returns);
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

describe("Member", () => {
  const provider = mockSettingProvider(10);
  const fakeClient = {
    provider: provider.provider,
  } as Makibot;
  const fakeGuild = {
    id: "g112233",
    client: fakeClient,
  } as unknown as Guild;
  const fakeGuildMember = {
    id: "gm112233",
    guild: fakeGuild,
    client: fakeClient,
  } as unknown as GuildMember;

  describe("#tagbag", () => {
    it("can be used to bind tags to the member", async () => {
      const member = new Member(fakeGuildMember);
      assert.equal(await member.tagbag.tag("score").get(5), 10);
      assert.equal(provider.get.mock.callCount(), 1);
      assert.deepEqual(provider.get.mock.calls[0].arguments, ["g112233", "gm112233:score", 5]);
    });
  });
});
