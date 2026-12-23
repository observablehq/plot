import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

it("interpolatorBarycentric preserves a horizontal ramp on both sides of the line", () => {
  const interpolate = Plot.interpolatorBarycentric();
  const values = interpolate([0, 1, 2], 5, 2, [0.5, 2.5, 4.5], [1, 1, 1], [0, 2, 4]);
  assert.deepStrictEqual(values, [0, 1, 2, 3, 4, 0, 1, 2, 3, 4]);
});

it("interpolatorBarycentric orders vertical samples, skips duplicates and clamps at the ends", () => {
  const interpolate = Plot.interpolatorBarycentric();
  const values = interpolate([2, 1, 3, 4], 1, 7, [0, 1, 1, 1, 1], [0, 5.5, 3.5, 1.5, 3.5], [0, 2, 6, 0, 6]);
  assert.deepStrictEqual(values, [0, 0, 3, 6, 4, 2, 2]);
});

it("interpolatorBarycentric projects pixel centers onto a diagonal line", () => {
  const interpolate = Plot.interpolatorBarycentric();
  const values = interpolate([0, 1, 2], 3, 3, [0.5, 1.5, 2.5], [2.5, 1.5, 0.5], [0, 2, 6]);
  assert.deepStrictEqual(values, [2, 4, 6, 1, 2, 4, 0, 1, 2]);
});

it("interpolatorBarycentric picks categories from adjacent collinear samples", () => {
  const interpolate = Plot.interpolatorBarycentric({random: () => 0.25});
  const values = interpolate([0, 1, 2], 5, 1, [0.5, 2.5, 4.5], [1, 1, 1], ["a", "b", "c"]);
  assert.deepStrictEqual(values, ["a", "a", "b", "b", "c"]);
});

it("interpolatorBarycentric interpolates between two distinct points", () => {
  const interpolate = Plot.interpolatorBarycentric();
  assert.deepStrictEqual(interpolate([0, 1], 3, 1, [0.5, 2.5], [0, 0], [1, 5]), [1, 3, 5]);
});

it("interpolatorBarycentric fills the raster for a single distinct point", () => {
  const interpolate = Plot.interpolatorBarycentric();
  assert.deepStrictEqual(interpolate([1], 2, 1, [0, 1], [0, 1], [2, 3]), [3, 3]);
  assert.deepStrictEqual(interpolate([0, 1], 2, 1, [1, 1], [1, 1], ["a", "a"]), ["a", "a"]);
});
