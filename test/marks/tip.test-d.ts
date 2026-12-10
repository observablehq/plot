import {it} from "vitest";
import * as Plot from "../../src/index.js";

const data = [{a: 1, b: 2}];

it("a mark tip cannot itself specify a tip", () => {
  Plot.dot(data, {
    x: "a",
    y: "b",
    tip: {
      x: "a",
      y: "b",
      // @ts-expect-error tip options do not include a nested tip
      tip: true
    }
  });
});

it("tip options cannot specify a tip", () => {
  // @ts-expect-error tip options do not include a nested tip
  Plot.tip(data, {x: "a", y: "b", tip: true});
});

it("valid tip options are accepted", () => {
  Plot.dot(data, {x: "a", y: "b", tip: {x: "a", y: "b", frameAnchor: "top", textPadding: 4}});
  Plot.tip(data, {x: "a", y: "b", anchor: "top-left"});
});
