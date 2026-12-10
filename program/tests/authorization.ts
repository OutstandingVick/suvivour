import assert from "node:assert/strict";
import { dies, Fixture, survives } from "./fixture";

describe("Market authorization and state guards", () => {
  let f: Fixture;
  beforeEach(async () => {
    f = new Fixture();
    await f.initialize();
  });

  it("restricts initialization to the upgrade authority and keeps config single-use", async () => {
    const fresh = new Fixture();
    await assert.rejects(fresh.initialize(0, fresh.alice.signer), /InvalidBootstrapAuthority/);
    await assert.rejects(fresh.initialize(10001), /InvalidFee/);
    await fresh.initialize();
    await assert.rejects(fresh.initialize(), /already in use/);
  });
  it("restricts creation to the admin or agent and enforces the expiry window", async () => {
    await assert.rejects(f.create(f.alice.signer), /Unauthorized/);
    await assert.rejects(f.create(f.admin, f.now + 299n), /InvalidExpiry/);
    await assert.rejects(f.create(f.admin, f.now + 2_592_001n), /InvalidExpiry/);
    await f.create(f.agent.signer, f.now + 2_592_000n);
  });
  it("rejects zero stakes and a substituted vault", async () => {
    await f.create();
    await assert.rejects(f.bet(f.alice, survives, 0), /ZeroStake/);
    await assert.rejects(f.bet(f.alice, survives, 1, f.bob.token), /ConstraintSeeds/);
  });
  it("rejects bets at and after expiry", async () => {
    await f.create();
    f.warp(f.expiry);
    await assert.rejects(f.bet(f.alice, survives, 1), /BettingExpired/);
    f.warp(f.expiry + 1n);
    await assert.rejects(f.bet(f.alice, dies, 1), /BettingExpired/);
    assert.equal(f.balance(f.vault), 0n);
  });
  it("rejects early, unauthorized, inconsistent and duplicate resolutions", async () => {
    await f.create();
    await assert.rejects(f.resolve(), /MarketNotExpired/);
    f.warp(f.expiry);
    await assert.rejects(f.resolve(survives, 5000, f.alice.signer), /Unauthorized/);
    await assert.rejects(f.resolve(dies), /OutcomeMismatch/);
    await assert.rejects(
      f.resolve(survives, 5000, f.resolver, Array(32).fill(0)),
      /InvalidSnapshotHash/,
    );
    await f.resolve();
    await assert.rejects(f.resolve(), /MarketClosed/);
  });
  it("enforces the agent cap across both sides and rolls back rejected stakes", async () => {
    await f.create();
    await f.bet(f.agent, survives, 55);
    await f.bet(f.agent, dies, 45);
    await assert.rejects(f.bet(f.agent, dies, 1), /AgentStakeCapExceeded/);
    assert.equal(f.balance(f.vault), 100n);
    assert.equal(f.marketState().totalDies.toNumber(), 45);
  });
  it("lets only admin pause and blocks creation and betting while paused", async () => {
    await assert.rejects(f.pause(true, f.alice.signer), /Unauthorized/);
    await f.pause(true);
    await assert.rejects(f.create(), /Paused/);
    await f.pause(false);
    await f.create();
    await f.pause(true);
    await assert.rejects(f.bet(f.alice, survives, 1), /Paused/);
    f.warp(f.expiry);
    await f.resolve();
  });
});
