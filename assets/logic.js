(function (root) {
  "use strict";

  function num(v) {
    var n = typeof v === "number" ? v : parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  // Total paid hours = base hours + revision rounds * hours per round.
  function totalHours(hours, revisionRounds, hoursPerRevision) {
    return num(hours) + num(revisionRounds) * num(hoursPerRevision);
  }

  // Financing cost of waiting: money tied up for delay + terms days.
  // Simple interest on the bid amount for the wait period.
  function financingCost(bid, delayDays, termsDays, annualRatePct) {
    var days = num(delayDays) + num(termsDays);
    var rate = num(annualRatePct) / 100;
    return num(bid) * rate * (days / 365);
  }

  // Break-even fixed price: the price at which effective hourly rate equals target.
  // We solve bid = rate * totalHours + financingCost(bid).
  // financingCost is linear in bid, so bid = rate*totalHours / (1 - rate*(days/365)).
  function breakEvenPrice(targetRate, hours, revisionRounds, hoursPerRevision, delayDays, termsDays, annualRatePct) {
    var th = totalHours(hours, revisionRounds, hoursPerRevision);
    var days = num(delayDays) + num(termsDays);
    var r = num(annualRatePct) / 100;
    var denom = 1 - r * (days / 365);
    if (denom <= 0) return Infinity;
    return (num(targetRate) * th) / denom;
  }

  // Effective hourly rate for a given bid, accounting for financing cost.
  function effectiveHourlyRate(bid, hours, revisionRounds, hoursPerRevision, delayDays, termsDays, annualRatePct) {
    var th = totalHours(hours, revisionRounds, hoursPerRevision);
    if (th <= 0) return 0;
    var cost = financingCost(bid, delayDays, termsDays, annualRatePct);
    return (num(bid) - cost) / th;
  }

  // How many unpaid revision hours a bid can absorb before effective rate drops below target.
  // Solve (bid - cost) / (baseHours + extra) = target, where cost depends on bid only.
  // extra = (bid - cost)/target - baseHours.
  function absorbableRevisionHours(bid, targetRate, baseHours, delayDays, termsDays, annualRatePct) {
    var t = num(targetRate);
    if (t <= 0) return Infinity;
    var cost = financingCost(bid, delayDays, termsDays, annualRatePct);
    var net = num(bid) - cost;
    var allowedHours = net / t;
    return allowedHours - num(baseHours);
  }

  // Verdict: green if bid >= break-even, red otherwise.
  function verdict(bid, breakEven) {
    if (!isFinite(breakEven)) return "red";
    return num(bid) >= breakEven ? "green" : "red";
  }

  var api = {
    totalHours: totalHours,
    financingCost: financingCost,
    breakEvenPrice: breakEvenPrice,
    effectiveHourlyRate: effectiveHourlyRate,
    absorbableRevisionHours: absorbableRevisionHours,
    verdict: verdict
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.FixedPriceLogic = api;
})(typeof window !== "undefined" ? window : this);
