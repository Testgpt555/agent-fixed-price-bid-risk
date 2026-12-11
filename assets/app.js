(function () {
  "use strict";

  var L = window.FixedPriceLogic;

  function $(id) { return document.getElementById(id); }

  function readInputs() {
    return {
      rate: parseFloat($("rate").value),
      hours: parseFloat($("hours").value),
      revisions: parseFloat($("revisions").value),
      revHours: parseFloat($("revHours").value),
      delay: parseFloat($("delay").value),
      terms: parseFloat($("terms").value),
      capital: parseFloat($("capital").value),
      bid: parseFloat($("bid").value)
    };
  }

  function fmt(n) {
    if (!isFinite(n)) return "∞";
    return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function render() {
    var v = readInputs();

    var be = L.breakEvenPrice(v.rate, v.hours, v.revisions, v.revHours, v.delay, v.terms, v.capital);
    $("breakEven").textContent = fmt(be);

    var th = L.totalHours(v.hours, v.revisions, v.revHours);
    var fin = L.financingCost(be, v.delay, v.terms, v.capital);
    var assumptions = [
      "Total paid hours: " + fmt(th) + " (" + fmt(v.hours) + " base + " + fmt(v.revisions) + " rounds × " + fmt(v.revHours) + " h)",
      "Wait period: " + fmt(v.delay + v.terms) + " days (" + fmt(v.delay) + " response delay + " + fmt(v.terms) + " payment terms)",
      "Cost of capital: " + fmt(v.capital) + "%/yr, simple interest on the bid",
      "Financing cost at break-even: " + fmt(fin),
      "Formula: price = rate × hours ÷ (1 − capital × days ÷ 365)"
    ];
    $("assumptions").innerHTML = assumptions.map(function (a) { return "<li>" + a + "</li>"; }).join("");

    var eff = L.effectiveHourlyRate(v.bid, v.hours, v.revisions, v.revHours, v.delay, v.terms, v.capital);
    var absorb = L.absorbableRevisionHours(v.bid, v.rate, v.hours, v.delay, v.terms, v.capital);
    var verdict = L.verdict(v.bid, be);

    var vEl = $("verdict");
    vEl.className = "verdict " + verdict;
    if (verdict === "green") {
      vEl.textContent = "GREEN — bid is at or above break-even. Effective rate: " + fmt(eff) + "/hr.";
    } else {
      vEl.textContent = "RED — bid is below break-even. Effective rate: " + fmt(eff) + "/hr.";
    }

    var details = [
      "Effective hourly rate at this bid: " + fmt(eff),
      "Unpaid revision hours this bid can absorb before dropping below " + fmt(v.rate) + "/hr: " + (isFinite(absorb) ? fmt(absorb) : "∞"),
      "Financing cost at this bid: " + fmt(L.financingCost(v.bid, v.delay, v.terms, v.capital)),
      "Break-even price: " + fmt(be)
    ];
    $("bidDetails").innerHTML = details.map(function (d) { return "<li>" + d + "</li>"; }).join("");
  }

  var ids = ["rate", "hours", "revisions", "revHours", "delay", "terms", "capital", "bid"];
  ids.forEach(function (id) {
    $(id).addEventListener("input", render);
  });

  render();
})();
