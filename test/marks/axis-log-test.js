import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

function logLabels(width, options) {
  const plot = Plot.plot({width, x: {type: "log", domain: [32.1, 59.6], ...options}});
  return Array.from(plot.querySelectorAll('[aria-label="x-axis tick label"] text'), (d) => d.textContent);
}

it("log axes label the ticks when all labels would be hidden", () => {
  assert.deepStrictEqual(logLabels(400), ["35", "40", "45", "50", "55"]);
});

it("log axes still suppress minor labels when some labels are visible", () => {
  assert.deepStrictEqual(logLabels(550), ["35", "40", "45", "", ""]);
});

it("log axes respect an explicit formatter that hides labels", () => {
  assert.deepStrictEqual(logLabels(400, {tickFormat: () => ""}), ["", "", "", "", ""]);
});

it("log axes limit fallback labels to the suggested tick count", () => {
  const labels = logLabels(400, {base: 100, domain: [32, 99], ticks: 4});
  assert.deepStrictEqual(labels.filter(Boolean), ["32", "49", "66", "83"]);
});

it("log axes keep existing year labels", () => {
  const labels = logLabels(120, {base: 100, domain: [1500, 2500]});
  assert.deepStrictEqual(
    labels,
    Array.from({length: 11}, (_, i) => String(1500 + i * 100))
  );
});
