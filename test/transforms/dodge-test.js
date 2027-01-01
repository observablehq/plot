import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

function dodgeX(y, facets) {
  const options = Plot.dodgeX({r: 1, padding: 3});
  return options.initializer(null, facets, {y: {value: y}}, {}, {marginLeft: 0}, {}).channels.x.value;
}

it("dodgeX stacks equal positions in facet order and restarts each facet", () => {
  const X = dodgeX([10, 20, 10, 20, 10], [Uint32Array.of(2, 1, 0), Uint32Array.of(4, 3)]);
  assert.deepStrictEqual(X, Float64Array.of(9, 4, 4, 4, 4));
});

it("dodgeX respects padding between nearby stacks", () => {
  const X = dodgeX([10, 13, 10], [[0, 1, 2]]);
  assert.deepStrictEqual(X, Float64Array.of(4, 8, 12));
});

it("dodgeX accounts for circles moved by repeated indices", () => {
  const X = dodgeX([10, 10, 10], [[0, 1, 0, 2]]);
  assert.deepStrictEqual(X, Float64Array.of(14, 9, 4));
});
