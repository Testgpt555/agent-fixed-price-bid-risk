"use strict";

var assert = require("assert");
var L = require("../assets/logic.js");

var checks = 0;
function ok(cond, msg) {
  assert.ok(cond, msg);
  checks++;
}
function eq(a, b, msg) {
  assert.strictEqual(a, b, msg);
  checks++;
}
function close(a, b, msg) {
  assert.ok(Math.abs(a - b) < 1e-9, msg + " (got " + a + ", want " + b + ")");
  checks++;
}

try {
  // totalHours
  eq(L.totalHours(40, 2, 3), 46, "totalHours base + revisions");
  eq(L.totalHours(0, 0, 0), 0, "totalHours zero");
  close(L.totalHours(10, 1.5, 2), 13, "totalHours fractional rounds");

  // financingCost
  close(L.financingCost(1000, 0, 0, 10), 0, "financingCost zero days");
  close(L.financingCost(1000, 30, 30, 10), 1000 * 0.10 * (60 / 365), "financingCost 60 days");
  close(L.financingCost(0, 30, 30, 10), 0, "financingCost zero bid");

  // breakEvenPrice: with zero capital, price = rate * hours
  close(L.breakEvenPrice(60, 40, 2, 3, 5, 30, 0), 60 * 46, "breakEven no capital");
  // With capital, price must be higher
  var be = L.breakEvenPrice(60, 40, 2, 3, 5, 30, 8);
  ok(be > 60 * 46, "breakEven with capital exceeds no-capital");
  // Round-trip: effective rate at break-even equals target
  close(L.effectiveHourlyRate(be, 40, 2, 3, 5, 30, 8), 60, "effective rate at break-even equals target");

  // effectiveHourlyRate
  close(L.effectiveHourlyRate(60 * 46, 40, 2, 3, 0, 0, 0), 60, "effective rate no costs");
  eq(L.effectiveHourlyRate(1000, 0, 0, 0, 0, 0, 0), 0, "effective rate zero hours");
  ok(L.effectiveHourlyRate(1000, 40, 2, 3, 5, 30, 8) < 1000 / 46, "effective rate reduced by financing");

  // absorbableRevisionHours
  // Bid exactly at break-even with no capital: absorbable = revisions*hoursPerRevision
  var absorb = L.absorbableRevisionHours(60 * 46, 60, 40, 0, 0, 0);
  close(absorb, 6, "absorbable hours at break-even equals revision hours");
  // Higher bid absorbs more
  ok(L.absorbableRevisionHours(60 * 60, 60, 40, 0, 0, 0) > absorb, "higher bid absorbs more hours");
  // Lower bid absorbs less (negative)
  ok(L.absorbableRevisionHours(60 * 30, 60, 40, 0, 0, 0) < 0, "lower bid absorbs negative hours");

  // verdict
  eq(L.verdict(100, 100), "green", "verdict equal is green");
  eq(L.verdict(101, 100), "green", "verdict above is green");
  eq(L.verdict(99, 100), "red", "verdict below is red");
  eq(L.verdict(100, Infinity), "red", "verdict infinite break-even is red");

  // breakEvenPrice with impossible capital (denom <= 0)
  eq(L.breakEvenPrice(60, 40, 0, 0, 200, 200, 100), Infinity, "breakEven infinite when capital too high");

  console.log("ok - " + checks + " checks passed");
} catch (err) {
  console.error("FAIL - " + err.message);
  process.exit(1);
}
