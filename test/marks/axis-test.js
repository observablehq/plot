import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

function intervalPlot(x = {}) {
  return Plot.plot({
    width: 640,
    x: {interval: 0.05, ...x},
    marks: [Plot.rectY([0.15, 0.25, 0.35, 0.95], {x: (d) => d, y: 1, interval: 0.05})]
  });
}

function xTickLabels(plot) {
  return Array.from(plot.querySelectorAll('[aria-label="x-axis tick label"] text'), (tick) => tick.textContent);
}

it("formats interval ticks without rounding away the fractional part of the tick", () => {
  const plot = intervalPlot();
  const ticks = plot.querySelectorAll('[aria-label="x-axis tick label"] text');
  const values = [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95];
  assert.deepEqual(
    xTickLabels(plot),
    values.map((value) => value.toFixed(2))
  );
  const scale = plot.scale("x");
  for (let index = 0; index < values.length; ++index) {
    const x = +ticks[index].getAttribute("transform").match(/^translate\(([^,]+)/)[1];
    assert.closeTo(x, scale.apply(values[index]), 1e-9);
  }
});

it("retains explicit formatting and tick counts for interval scales", () => {
  assert.deepEqual(xTickLabels(intervalPlot({tickFormat: ".1f"})), [
    "0.1",
    "0.3",
    "0.3",
    "0.5",
    "0.6",
    "0.7",
    "0.8",
    "0.8",
    "0.9"
  ]);
  assert.deepEqual(
    xTickLabels(intervalPlot({ticks: 18})),
    Array.from({length: 18}, (_, index) => ((index + 3) / 20).toFixed(2))
  );
});

it("retains quarter-step labels even when all interval ticks are shown", () => {
  const plot = Plot.plot({
    x: {interval: 0.25, ticks: 13},
    marks: [Plot.rectY([0.25, 3], {x: (d) => d, y: 1, interval: 0.25})]
  });
  assert.deepEqual(
    xTickLabels(plot),
    Array.from({length: 13}, (_, index) => ((index + 1) / 4).toFixed(2))
  );
});

it("retains the default approximation for non-terminating interval values", () => {
  const plot = Plot.plot({
    width: 420,
    x: {domain: [0, 1], interval: Plot.numberInterval(-3)},
    marks: [
      Plot.dot([
        [0, 0],
        [1, 1]
      ])
    ]
  });
  assert.deepEqual(xTickLabels(plot), ["0.0", "0.3", "0.7", "1.0"]);
});

it.each([
  [2 / 3, [0, 3], ["0.0", "0.7", "1.3", "2.0", "2.7"]],
  [1 / 49, [0, 1], ["0.0", "0.2", "0.4", "0.7", "0.9"]]
])("retains concise labels for a computed interval of %s", (interval, domain, labels) => {
  const plot = Plot.plot({width: 420, x: {domain, interval}});
  assert.deepEqual(xTickLabels(plot), labels);
});

it("retains concise labels when the numeric step has floating-point noise", () => {
  const plot = Plot.plot({
    x: {domain: [0, 1], interval: 0.1 + 0.2},
    marks: [
      Plot.dot([
        [0, 0],
        [1, 1]
      ])
    ]
  });
  assert.deepEqual(xTickLabels(plot), ["0.0", "0.3", "0.6", "0.9"]);
});

it("formats an interval with a terminating fractional reciprocal", () => {
  const plot = Plot.plot({
    x: {domain: [0, 0.4], interval: Plot.numberInterval(-12.5), ticks: 4},
    marks: [
      Plot.dot([
        [0, 0],
        [0.4, 1]
      ])
    ]
  });
  assert.deepEqual(xTickLabels(plot), ["0.00", "0.16", "0.32"]);
});

it("retains ungrouped integer years on a numeric interval scale", () => {
  const plot = Plot.plot({
    x: {domain: [1990, 2025], interval: 5},
    marks: [
      Plot.dot([
        [1990, 0],
        [2025, 1]
      ])
    ]
  });
  assert.deepEqual(xTickLabels(plot), ["1990", "1995", "2000", "2005", "2010", "2015", "2020", "2025"]);
});
