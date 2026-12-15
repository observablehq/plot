import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";

it("Plot.binX calls the data reducer on the rows in each facet’s bins", () => {
  const data = [
    {x: 2, id: "a"},
    {x: 8, id: "b"},
    {x: 3, id: "c"},
    {x: 4, id: "d"}
  ];
  const bin = Plot.binX({data: (rows) => rows.map((d) => d.id).join(""), y: "count"}, {x: "x", thresholds: [0, 5, 10]});
  const result = bin.transform(data, [[0, 1, 2], [3]]);
  assert.deepStrictEqual(result.data, ["ac", "b", "d"]);
  assert.deepStrictEqual(result.facets, [[0, 1], [2]]);
  assert.deepStrictEqual(Plot.valueof(result.data, bin.y), [2, 1, 1]);
});

it("Plot.binX reduces a channel specification and infers its field label", () => {
  const data = [
    {x: 1, n: 2},
    {x: 8, n: 7},
    {x: 3, n: 4}
  ];
  const bin = Plot.binX({y: "mean"}, {x: "x", y: {value: "n"}, thresholds: [0, 5, 10]});
  const result = bin.transform(data, [[0, 1, 2]]);
  assert.deepStrictEqual(Plot.valueof(result.data, bin.y), [3, 7]);
  assert.strictEqual(bin.y.label, "n");
});

it("Plot.bin does not return unspecified options", () => {
  const A = Plot.bin({});
  assert.strictEqual("z" in A, false);
  assert.strictEqual("fill" in A, false);
  assert.strictEqual("stroke" in A, false);
  const B = Plot.bin({}, {fill: "red"});
  assert.strictEqual(B.fill, "red");
  assert.strictEqual("z" in B, false);
  assert.strictEqual("stroke" in B, false);
  const C = Plot.bin({}, {stroke: "red"});
  assert.strictEqual(C.stroke, "red");
  assert.strictEqual("z" in C, false);
  assert.strictEqual("fill" in C, false);
  const D = Plot.bin({}, {fill: "red", stroke: "x"});
  assert.strictEqual(D.fill, "red");
  assert.strictEqual(D.stroke.label, "x");
  assert.strictEqual("z" in D, false);
});

it("Plot.bin does return specified options", () => {
  const A = Plot.bin({}, {fill: null});
  assert.strictEqual(A.fill, null);
  assert.strictEqual("z" in A, false);
  assert.strictEqual("stroke" in A, false);
  const B = Plot.bin({}, {stroke: null});
  assert.strictEqual(B.stroke, null);
  assert.strictEqual("z" in B, false);
  assert.strictEqual("fill" in B, false);
  const C = Plot.bin({}, {z: null});
  assert.strictEqual(C.z, null);
  assert.strictEqual("fill" in C, false);
  assert.strictEqual("stroke" in C, false);
});
