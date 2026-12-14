import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

it("the quantile map normalizes ranks of strings in each series", () => {
  const data = ["c", "x", "a", "y", "b", null];
  const mark = Plot.dot(data, Plot.mapY("quantile", {y: data, z: [1, 2, 1, 2, 1, 2]}));
  assert.deepStrictEqual(mark.initialize().channels.y.value, [1, 0, 0, 1, 0.5, NaN]);
});

it("the quantile map counts ties and ignores missing values", () => {
  const data = [2, NaN, 1, 1, undefined, 3];
  const mark = Plot.dot(data, Plot.mapY("quantile", {y: data}));
  assert.deepStrictEqual(mark.initialize().channels.y.value, [2 / 3, NaN, 0, 0, NaN, 1]);
});
