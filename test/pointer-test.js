// @vitest-environment node

import * as Plot from "@observablehq/plot";
import {JSDOM} from "jsdom";
import {afterEach, assert, beforeEach, describe, it} from "vitest";

function setup() {
  const jsdom = new JSDOM("");
  const window = jsdom.window;
  global.window = window;
  global.document = window.document;
  global.Event = window.Event;
  global.Node = window.Node;
  global.NodeList = window.NodeList;
  global.HTMLCollection = window.HTMLCollection;
  window.SVGElement.prototype.getBBox = () => ({x: 0, y: 0, width: 100, height: 20});

  const rafQueue = [];
  global.requestAnimationFrame = (fn) => rafQueue.push(fn);
  global.cancelAnimationFrame = (id) => (rafQueue[id - 1] = null);

  function flushAnimationFrame() {
    let q;
    while ((q = rafQueue.splice(0)).length) q.forEach((fn) => fn?.());
  }

  function pointer(svg, type, x, y) {
    const e = new window.Event(type, {bubbles: true});
    e.clientX = x;
    e.clientY = y;
    e.pointerType = "mouse";
    svg.dispatchEvent(e);
  }

  return {pointer, flushAnimationFrame};
}

function teardown() {
  delete global.window;
  delete global.document;
  delete global.Event;
  delete global.Node;
  delete global.NodeList;
  delete global.HTMLCollection;
  delete global.requestAnimationFrame;
  delete global.cancelAnimationFrame;
}

function visibleTips(svg) {
  return [...svg.querySelectorAll("[aria-label=tip]")].filter((g) => g.querySelector("text")).length;
}

// The pointer position of the point (x, y) in the facet f.
function facetPoint(svg, f, x, y) {
  const fx = svg.scale("fx");
  const fy = svg.scale("fy");
  return [
    svg.scale("x").apply(x) + (fx ? fx.apply(f) - svg.scale("x").range[0] : 0),
    svg.scale("y").apply(y) + (fy ? fy.apply(f) - svg.scale("y").range[1] : 0)
  ];
}

describe("pointer pool", () => {
  let pointer, flushAnimationFrame;

  beforeEach(() => ({pointer, flushAnimationFrame} = setup()));
  afterEach(teardown);

  it("multiple tip: true marks show only one tip", () => {
    const svg = Plot.plot({
      marks: [
        Plot.dot([{x: 1, y: 1}, {x: 2, y: 2}], {x: "x", y: "y", tip: true}), // prettier-ignore
        Plot.dot([{x: 1.1, y: 1.1}, {x: 2.1, y: 2.1}], {x: "x", y: "y", tip: true}) // prettier-ignore
      ]
    });
    pointer(svg, "pointerenter", 40, 370);
    pointer(svg, "pointermove", 40, 370);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
  });

  it("compound marks with tip: true show only one tip", () => {
    const svg = Plot.boxX([1, 2, 3, 4, 5, 10, 20], {tip: true}).plot();
    const tips = svg.querySelectorAll("[aria-label=tip]");
    assert.ok(tips.length > 1, "boxX should create multiple tip marks");
    pointer(svg, "pointerenter", 100, 15);
    pointer(svg, "pointermove", 100, 15);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
  });

  it("crosshair renders all sub-marks (does not pool)", () => {
    const svg = Plot.plot({
      marks: [Plot.crosshair([{x: 1, y: 1}, {x: 2, y: 2}], {x: "x", y: "y"})] // prettier-ignore
    });
    pointer(svg, "pointerenter", 40, 370);
    pointer(svg, "pointermove", 40, 370);
    flushAnimationFrame();
    // crosshair creates 4 sub-marks (ruleX, ruleY, textX, textY);
    // all should render independently since they don't pool
    const rules = svg.querySelectorAll("[aria-label^='crosshair']");
    assert.ok(rules.length >= 2, "crosshair should have at least 2 sub-marks rendered");
  });

  it("crosshair and tip: true coexist", () => {
    const svg = Plot.plot({
      marks: [
        Plot.dot([{x: 1, y: 1}, {x: 2, y: 2}], {x: "x", y: "y", tip: true}), // prettier-ignore
        Plot.crosshair(
          [
            {x: 1, y: 1},
            {x: 2, y: 2}
          ],
          {x: "x", y: "y"}
        )
      ]
    });
    pointer(svg, "pointerenter", 40, 370);
    pointer(svg, "pointermove", 40, 370);
    flushAnimationFrame();
    // The tip should render (1 from the dot's tip: true)
    assert.strictEqual(visibleTips(svg), 1);
    // The crosshair sub-marks should also render
    const crosshairMarks = svg.querySelectorAll("[aria-label^='crosshair']");
    assert.ok(crosshairMarks.length >= 2, "crosshair sub-marks should also render");
  });

  it("explicit tip(pointer) pools with tip: true", () => {
    const data = [{x: 1, y: 1}, {x: 2, y: 2}]; // prettier-ignore
    const svg = Plot.plot({
      marks: [Plot.dot(data, {x: "x", y: "y", tip: true}), Plot.tip(data, Plot.pointer({x: "x", y: "y", pool: true}))]
    });
    pointer(svg, "pointerenter", 40, 370);
    pointer(svg, "pointermove", 40, 370);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
  });

  it.each([false, true])("pool: false keeps the highlight independent (rendered first: %s)", (highlightFirst) => {
    const near = Plot.tip([{x: 1, y: 1, title: "near"}], Plot.pointer({x: "x", y: "y", title: "title"}));
    const far = Plot.tip([{x: 1.01, y: 1.01, title: "far"}], Plot.pointer({x: "x", y: "y", title: "title"}));
    const highlight = Plot.dot(
      [{x: 1.02, y: 1.02}],
      Plot.pointer({x: "x", y: "y", pool: false, r: 8, stroke: "red", fill: "none"})
    );
    const svg = Plot.plot({
      x: {domain: [1, 2]},
      y: {domain: [1, 2]},
      marks: highlightFirst ? [highlight, near, far] : [near, far, highlight]
    });
    const x = svg.scale("x").apply(1);
    const y = svg.scale("y").apply(1);
    pointer(svg, "pointerenter", x, y);
    pointer(svg, "pointermove", x, y);
    flushAnimationFrame();
    assert.strictEqual(svg.querySelectorAll("[aria-label=dot] circle").length, 1);
    assert.strictEqual(visibleTips(svg), 1);
  });

  it("a pointer that picks nothing does not outrank a pick", () => {
    const svg = Plot.plot({
      x: {domain: [0, 10]},
      y: {domain: [0, 10]},
      marks: [
        Plot.dot([{id: "near", x: 2, y: 2}], {x: "x", y: "y", title: "id", tip: true}),
        Plot.dot([{id: "far", x: 9, y: 9}], {x: "x", y: "y", title: "id", tip: {maxRadius: 1}})
      ]
    });
    const x = svg.scale("x").apply(2) + 10;
    const y = svg.scale("y").apply(2);
    pointer(svg, "pointerenter", x, y);
    pointer(svg, "pointermove", x, y);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
  });

  it.each([
    {fx: "f", tip: "x"},
    {fx: "f", tip: {pointer: "x", pool: false}},
    {fy: "f", tip: "y"},
    {fy: "f", tip: {pointer: "y", pool: false}}
  ])("a facet that picks nothing does not outrank a pick (%o)", (options) => {
    const data = [{f: "a", x: 1, y: 1}, {f: "b", x: 1, y: 1}]; // prettier-ignore
    const svg = Plot.plot({
      x: {domain: [0, 2]},
      y: {domain: [0, 2]},
      marks: [Plot.dot(data, {x: "x", y: "y", ...options})]
    });
    let [x, y] = facetPoint(svg, "a", 1, 1);
    if (options.fx) y -= 60; // facet b picks nothing
    else x += 60;
    pointer(svg, "pointerenter", x, y);
    pointer(svg, "pointermove", x, y);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
    assert.strictEqual(svg.value, data[0]);
    pointer(svg, "pointerleave", 0, 0);
    flushAnimationFrame();
    assert.strictEqual(svg.value, null);
  });

  it("a faceted tip dispatches the value of the closest pick", () => {
    const data = [{f: "a", x: 2, y: 5}, {f: "b", x: 0, y: 5}]; // prettier-ignore
    const svg = Plot.plot({
      x: {domain: [0, 2]},
      y: {domain: [0, 10]},
      marks: [Plot.dot(data, {x: "x", y: "y", fx: "f", tip: "x"})]
    });
    const [xa, y] = facetPoint(svg, "a", 2, 5); // both facets pick between xa and xb
    const [xb] = facetPoint(svg, "b", 0, 5);
    pointer(svg, "pointerenter", xb - 1, y);
    pointer(svg, "pointermove", xb - 1, y);
    flushAnimationFrame();
    assert.strictEqual(svg.value, data[1]);
    pointer(svg, "pointermove", xa + 1, y);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
    assert.strictEqual(svg.value, data[0]);
  });

  it("pointerleave hides all tips", () => {
    const svg = Plot.plot({
      marks: [
        Plot.dot([{x: 1, y: 1}, {x: 2, y: 2}], {x: "x", y: "y", tip: true}), // prettier-ignore
        Plot.dot([{x: 1.1, y: 1.1}, {x: 2.1, y: 2.1}], {x: "x", y: "y", tip: true}) // prettier-ignore
      ]
    });
    pointer(svg, "pointerenter", 40, 370);
    pointer(svg, "pointermove", 40, 370);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 1);
    pointer(svg, "pointerleave", 0, 0);
    flushAnimationFrame();
    assert.strictEqual(visibleTips(svg), 0);
  });
});
