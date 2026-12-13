import {expectTypeOf, it} from "vitest";
import type {Channels} from "../src/channel.js";
import * as Plot from "../src/index.js";

it("Mark.initialize returns the data, facets, and channels", () => {
  const mark = Plot.dot([{x: 1, y: 2}], {x: "x", y: "y"});
  const initialized = mark.initialize();
  expectTypeOf(initialized).toEqualTypeOf<{data: any[]; facets: number[][]; channels: Channels}>();
  expectTypeOf(initialized.data).toEqualTypeOf<any[]>();
  expectTypeOf(initialized.facets).toEqualTypeOf<number[][]>();
  expectTypeOf(initialized.channels).toEqualTypeOf<Channels>();
});

it("Mark.initialize accepts facets, facet channels, and plot options", () => {
  const mark = Plot.dot(
    [
      {x: 1, y: 2},
      {x: 3, y: 4}
    ],
    {x: "x", y: "y"}
  );
  const initialized = mark.initialize([[0, 1]], {fx: {value: ["a", "a"]}}, {width: 400});
  expectTypeOf(initialized.facets).toEqualTypeOf<number[][]>();
});
