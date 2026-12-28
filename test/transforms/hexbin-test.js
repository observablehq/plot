import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

function hexbin(points) {
  const {initializer} = Plot.hexbin({r: "count"}, {binWidth: 20});
  const x = {value: points.map((d) => d[0])};
  const y = {value: points.map((d) => d[1])};
  return initializer(points, [Array.from(points.keys())], {x, y}, {}, {}, {}).channels;
}

it("Plot.hexbin keeps the points near the sloped edges of a hexagon in that hexagon", () => {
  const {x, y, r} = hexbin([
    [0.5, 0],
    [1.5, 10.7],
    [-0.5, 10.7],
    [1.5, -10.7],
    [-0.5, -10.7]
  ]);
  assert.deepStrictEqual(x.value, [0.5]);
  assert.deepStrictEqual(y.value, [0]);
  assert.deepStrictEqual(r.value, [5]);
});

it("Plot.hexbin assigns the points beyond the sloped edges of a hexagon to its neighbors", () => {
  const {x, y, r} = hexbin([
    [9.5, 6.6],
    [-8.5, 6.6],
    [9.5, -6.6],
    [-8.5, -6.6]
  ]);
  assert.deepStrictEqual(x.value, [10.5, -9.5, 10.5, -9.5]);
  assert.deepStrictEqual(y.value.map(Math.round), [17, 17, -17, -17]);
  assert.deepStrictEqual(r.value, [1, 1, 1, 1]);
});
