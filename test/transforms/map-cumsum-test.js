import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

it("Plot.mapY cumsum adds numeric strings and skips missing values", () => {
  const values = [2, "3", undefined, 0, 4];
  const mark = Plot.dot(values, Plot.mapY("cumsum", {y: values}));
  const {
    channels: {
      y: {value}
    }
  } = mark.initialize();
  assert.deepStrictEqual(value, [2, 5, 5, 5, 9]);
});
