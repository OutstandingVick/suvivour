import assert from "node:assert/strict";
import { dies, Fixture, snapshotHash, survives } from "./fixture";

describe("Parimutuel settlement", () => {
  it("escrows both sides, publishes the receipt, pays pro-rata, and pays losers zero", async () => {
    const f = new Fixture();
    await f.initialize();
    await f.create();
    await f.bet(f.alice, survives, 100);
    await f.bet(f.bob, survives, 300);
    await f.bet(f.carol, dies, 200);
    assert.equal(f.balance(f.vault), 600n);
    await assert.rejects(f.claim(f.alice), /MarketUnsettled/);
    f.warp(f.expiry);
    await f.resolve();
    const market = f.marketState();
    assert.deepEqual(market.outcome, survives);
    assert.deepEqual(market.snapshotHash, snapshotHash);
    assert.equal(market.observedLiquidityUsdCents.toNumber(), 5000);
    assert.equal(market.resolvedAt.toString(), f.expiry.toString());
    await f.claim(f.bob);
    await f.claim(f.carol);
    await f.claim(f.alice);
    assert.equal(f.balance(f.alice.token), 1050n);
    assert.equal(f.balance(f.bob.token), 1150n);
    assert.equal(f.balance(f.carol.token), 800n);
    assert.equal(f.balance(f.vault), 0n);
    await assert.rejects(f.claim(f.alice), /AlreadyClaimed/);
    await assert.rejects(f.claim(f.carol), /AlreadyClaimed/);
  });

  it("takes fees only from profit and rounds each winner's share down", async () => {
    const f = new Fixture();
    await f.initialize(1000);
    await f.create();
    await f.bet(f.alice, dies, 100);
    await f.bet(f.bob, dies, 200);
    await f.bet(f.carol, survives, 200);
    f.warp(f.expiry);
    await f.resolve(dies, 4999);
    await f.claim(f.alice);
    await f.claim(f.bob);
    assert.equal(f.balance(f.alice.token), 1060n);
    assert.equal(f.balance(f.bob.token), 1120n);
    assert.equal(f.balance(f.feeVault), 19n);
    assert.equal(f.balance(f.vault), 1n);
    await assert.rejects(f.withdrawFees(1, f.carol), /Unauthorized/);
    const admin = f.actor(f.admin);
    await f.withdrawFees(19, admin);
    assert.equal(f.balance(admin.token), 1019n);
    assert.equal(f.balance(f.feeVault), 0n);
  });

  it("refunds all stakes with no fee if the winning side was empty", async () => {
    const f = new Fixture();
    await f.initialize(1000);
    await f.create();
    await f.bet(f.alice, dies, 31);
    await f.bet(f.bob, dies, 99);
    f.warp(f.expiry);
    await f.resolve();
    await f.claim(f.alice);
    await f.claim(f.bob);
    assert.equal(f.balance(f.alice.token), 1000n);
    assert.equal(f.balance(f.bob.token), 1000n);
    assert.equal(f.balance(f.feeVault), 0n);
    assert.equal(f.balance(f.vault), 0n);
  });
});
