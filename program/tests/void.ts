import assert from "node:assert/strict";
import { dies, Fixture, survives } from "./fixture";

describe("Void and refunds", () => {
  it("permits void at expiry plus 48h and returns both sides without fees", async () => {
    const f = new Fixture();
    await f.initialize(1000);
    await f.create();
    await f.bet(f.alice, survives, 50);
    await f.bet(f.alice, dies, 75);
    await f.bet(f.bob, dies, 200);
    f.warp(f.expiry + 172799n);
    await assert.rejects(f.void(), /VoidTooEarly/);
    f.warp(f.expiry + 172800n);
    await assert.rejects(f.void(f.alice.signer), /Unauthorized/);
    await f.void(f.resolver);
    await assert.rejects(f.resolve(), /MarketClosed/);
    await f.claim(f.alice);
    await f.claim(f.bob);
    assert.equal(f.balance(f.alice.token), 1000n);
    assert.equal(f.balance(f.bob.token), 1000n);
    assert.equal(f.balance(f.feeVault), 0n);
    assert.equal(f.balance(f.vault), 0n);
  });
});
