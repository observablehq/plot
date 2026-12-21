import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";
import {curveLinear, curveStep} from "d3";

it("area(data, options) has the expected defaults", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1"});
  assert.strictEqual(area.data, undefined);
  // assert.strictEqual(area.transform, undefined);
  assert.deepStrictEqual(Object.keys(area.channels), ["x1", "y1"]);
  assert.deepStrictEqual(
    Object.values(area.channels).map((c) => c.value),
    ["0", "1"]
  );
  assert.deepStrictEqual(
    Object.values(area.channels).map((c) => c.scale),
    ["x", "y"]
  );
  assert.strictEqual(area.curve, curveLinear);
  assert.strictEqual(area.fill, undefined);
  assert.strictEqual(area.fillOpacity, undefined);
  assert.strictEqual(area.stroke, undefined);
  assert.strictEqual(area.strokeWidth, undefined);
  assert.strictEqual(area.strokeOpacity, undefined);
  assert.strictEqual(area.strokeLinejoin, undefined);
  assert.strictEqual(area.strokeLinecap, undefined);
  assert.strictEqual(area.strokeMiterlimit, undefined);
  assert.strictEqual(area.strokeDasharray, undefined);
  assert.strictEqual(area.strokeDashoffset, undefined);
  assert.strictEqual(area.mixBlendMode, undefined);
  assert.strictEqual(area.shapeRendering, undefined);
});

it("area(data, {x1, y1, y2}) specifies an optional y2 channel", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", y2: "2"});
  const {y2} = area.channels;
  assert.strictEqual(y2.value, "2");
  assert.strictEqual(y2.scale, "y");
});

it("area(data, {x1, x2, y1}) specifies an optional x2 channel", () => {
  const area = Plot.area(undefined, {x1: "0", x2: "1", y1: "2"});
  const {x2} = area.channels;
  assert.strictEqual(x2.value, "1");
  assert.strictEqual(x2.scale, "x");
});

it("area(data, {z}) specifies an optional z channel", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", z: "2"});
  const {z} = area.channels;
  assert.strictEqual(z.value, "2");
  assert.strictEqual(z.scale, undefined);
});

it("area(data, {title}) specifies an optional title channel", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", title: "2"});
  const {title} = area.channels;
  assert.strictEqual(title.value, "2");
  assert.strictEqual(title.scale, undefined);
});

it("area(data, {fill}) allows fill to be a constant color", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", fill: "red"});
  assert.strictEqual(area.fill, "red");
});

it("area(data, {fill}) allows fill to be null", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", fill: null});
  assert.strictEqual(area.fill, "none");
});

it("area(data, {fill}) allows fill to be a variable color", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", fill: "x"});
  assert.strictEqual(area.fill, undefined);
  const {fill} = area.channels;
  assert.strictEqual(fill.value, "x");
  assert.strictEqual(fill.scale, "auto");
});

it("area(data, {fill}) implies a default z channel if fill is variable", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", fill: "2", stroke: "3"}); // fill takes priority
  const {z} = area.channels;
  assert.strictEqual(z.value, "2");
  assert.strictEqual(z.scale, undefined);
});

it("area(data, {stroke}) allows stroke to be a constant color", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", stroke: "red"});
  assert.strictEqual(area.stroke, "red");
});

it("area(data, {stroke}) allows stroke to be null", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", stroke: null});
  assert.strictEqual(area.stroke, undefined);
});

it("area(data, {stroke}) allows stroke to be a variable color", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", stroke: "x"});
  assert.strictEqual(area.stroke, undefined);
  const {stroke} = area.channels;
  assert.strictEqual(stroke.value, "x");
  assert.strictEqual(stroke.scale, "auto");
});

it("area(data, {stroke}) implies a default z channel if stroke is variable", () => {
  const area = Plot.area(undefined, {x1: "0", y1: "1", stroke: "2"});
  const {z} = area.channels;
  assert.strictEqual(z.value, "2");
  assert.strictEqual(z.scale, undefined);
});

it("area(data, {curve}) specifies a named curve or function", () => {
  assert.strictEqual(Plot.area(undefined, {x1: "0", y1: "1", curve: "step"}).curve, curveStep);
  assert.strictEqual(Plot.area(undefined, {x1: "0", y1: "1", curve: curveStep}).curve, curveStep);
});

it("areaX(data, {x, y}) defaults x1 to zero, x2 to x, and y1 to y", () => {
  const area = Plot.areaX(undefined, {x: "0", y: "1"});
  const {x1} = area.channels;
  // assert.strictEqual(x1.value, 0);
  assert.strictEqual(x1.scale, "x");
  const {x2} = area.channels;
  assert.strictEqual(x2.value.label, "0");
  assert.strictEqual(x2.scale, "x");
  const {y1} = area.channels;
  assert.strictEqual(y1.value, "1");
  assert.strictEqual(y1.scale, "y");
});

it("areaY(data, {x, y}) defaults x1 to x, y1 to zero, and y2 to y", () => {
  const area = Plot.areaY(undefined, {x: "0", y: "1"});
  const {x1} = area.channels;
  assert.strictEqual(x1.value, "0");
  assert.strictEqual(x1.scale, "x");
  const {y1} = area.channels;
  // assert.strictEqual(y1.value, 0);
  assert.strictEqual(y1.scale, "y");
  const {y2} = area.channels;
  assert.strictEqual(y2.value.label, "1");
  assert.strictEqual(y2.scale, "y");
});

it("areaY(data, {x, y2, fill}) implies a default z channel from fill", () => {
  const area = Plot.areaY(undefined, {x: "x", y2: "y", fill: "g"});
  assert.strictEqual(area.z, undefined);
  assert.strictEqual(area.channels.z.value, "g");
});

it("areaY(data, {x, y1, y2, stroke}) implies a default z channel from stroke", () => {
  const area = Plot.areaY(undefined, {x: "x", y1: "y1", y2: "y2", stroke: "g"});
  assert.strictEqual(area.z, undefined);
  assert.strictEqual(area.channels.z.value, "g");
});

it("areaY(data, {x, y, fill}) defaults z to null when fill or stroke equals y", () => {
  assert.strictEqual(Plot.areaY(undefined, {x: "x", y: "y", fill: "y"}).z, null);
  assert.strictEqual(Plot.areaY(undefined, {x: "x", y: "y", fill: "y"}).channels.z, undefined);
  assert.strictEqual(Plot.areaY(undefined, {x: "x", y: "y", stroke: "y"}).z, null);
  assert.strictEqual(Plot.areaY(undefined, {x: "x", y: "y", stroke: "y"}).channels.z, undefined);
  assert.strictEqual(Plot.areaY(undefined, {x: "x", y: "y", color: "y", line: true}).z, null);
});

it("areaX(data, {y, x2, fill}) implies a default z channel from fill", () => {
  const area = Plot.areaX(undefined, {y: "y", x2: "x", fill: "g"});
  assert.strictEqual(area.z, undefined);
  assert.strictEqual(area.channels.z.value, "g");
});

it("areaX(data, {y, x1, x2, stroke}) implies a default z channel from stroke", () => {
  const area = Plot.areaX(undefined, {y: "y", x1: "x1", x2: "x2", stroke: "g"});
  assert.strictEqual(area.z, undefined);
  assert.strictEqual(area.channels.z.value, "g");
});

it("areaX(data, {y, x, fill}) defaults z to null when fill or stroke equals x", () => {
  assert.strictEqual(Plot.areaX(undefined, {y: "y", x: "x", fill: "x"}).z, null);
  assert.strictEqual(Plot.areaX(undefined, {y: "y", x: "x", fill: "x"}).channels.z, undefined);
  assert.strictEqual(Plot.areaX(undefined, {y: "y", x: "x", stroke: "x"}).z, null);
  assert.strictEqual(Plot.areaX(undefined, {y: "y", x: "x", stroke: "x"}).channels.z, undefined);
  assert.strictEqual(Plot.areaX(undefined, {y: "y", x: "x", color: "x", line: true}).z, null);
});

it("areaY and areaX group by fill when using y1/y2 or x1/x2 without stroke", () => {
  const data = [
    {x: 0, y: 1, g: "a"},
    {x: 0, y: 2, g: "b"},
    {x: 1, y: 2, g: "a"},
    {x: 1, y: 3, g: "b"},
    {x: 2, y: 1, g: "a"},
    {x: 2, y: 2, g: "b"}
  ];
  const implicitY = Plot.plot({marks: [Plot.areaY(data, {x: "x", y2: "y", fill: "g"})]});
  const explicitY = Plot.plot({marks: [Plot.areaY(data, {x: "x", y2: "y", fill: "g", z: "g"})]});
  assert.strictEqual(implicitY.querySelectorAll("g[aria-label='area'] path").length, 2);
  assert.deepStrictEqual(
    Array.from(implicitY.querySelectorAll("g[aria-label='area'] path"), (p) => [
      p.getAttribute("fill"),
      p.getAttribute("d")
    ]),
    Array.from(explicitY.querySelectorAll("g[aria-label='area'] path"), (p) => [
      p.getAttribute("fill"),
      p.getAttribute("d")
    ])
  );
  const implicitX = Plot.plot({marks: [Plot.areaX(data, {y: "x", x2: "y", fill: "g"})]});
  const explicitX = Plot.plot({marks: [Plot.areaX(data, {y: "x", x2: "y", fill: "g", z: "g"})]});
  assert.strictEqual(implicitX.querySelectorAll("g[aria-label='area'] path").length, 2);
  assert.deepStrictEqual(
    Array.from(implicitX.querySelectorAll("g[aria-label='area'] path"), (p) => [
      p.getAttribute("fill"),
      p.getAttribute("d")
    ]),
    Array.from(explicitX.querySelectorAll("g[aria-label='area'] path"), (p) => [
      p.getAttribute("fill"),
      p.getAttribute("d")
    ])
  );
});
