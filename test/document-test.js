// @vitest-environment node

import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";
import {JSDOM} from "jsdom";

it("Plot.plot supports the document option", () => {
  const {window} = new JSDOM("");
  const svg = Plot.plot({document: window.document, marks: [Plot.barY([1, 2, 4, 3])]});
  assert.strictEqual(svg.ownerDocument, window.document);
});

it("Plot.plot supports the document option for inline legends", () => {
  const {window} = new JSDOM("");
  const figure = Plot.plot({document: window.document, color: {legend: true}, marks: [Plot.cellX([1, 2, 4, 3])]});
  assert.strictEqual(figure.ownerDocument, window.document);
});

it("mark.plot supports the document option", () => {
  const {window} = new JSDOM("");
  const svg = Plot.barY([1, 2, 4, 3]).plot({document: window.document});
  assert.strictEqual(svg.ownerDocument, window.document);
});

it("Plot.legend supports the document option", () => {
  const {window} = new JSDOM("");
  const svg = Plot.legend({document: window.document, color: {type: "linear"}});
  assert.strictEqual(svg.ownerDocument, window.document);
});

it("plot.legend supports the document option for quantitative color scales", () => {
  const {window: window1} = new JSDOM("");
  const {window: window2} = new JSDOM("");
  const svg = Plot.plot({document: window1.document, marks: [Plot.cellX([1, 2, 4, 3])]}).legend("color", {
    document: window2.document
  });
  assert.strictEqual(svg.ownerDocument, window2.document);
});

it("plot.legend inherits the document option", () => {
  const {window} = new JSDOM("");
  const svg = Plot.plot({document: window.document, marks: [Plot.cellX([1, 2, 4, 3])]}).legend("color");
  assert.strictEqual(svg.ownerDocument, window.document);
});

it("plot.legend inherits the document option if that option is present but undefined", () => {
  const {window} = new JSDOM("");
  const svg = Plot.plot({document: window.document, marks: [Plot.cellX([1, 2, 4, 3])]}).legend("color", {
    document: undefined
  });
  assert.strictEqual(svg.ownerDocument, window.document);
});

it("plot.legend supports the document option for categorical color scales", () => {
  const {window} = new JSDOM("");
  const svg = Plot.plot({
    document: window.document,
    color: {type: "categorical"},
    marks: [Plot.cellX([1, 2, 4, 3])]
  }).legend("color");
  assert.strictEqual(svg.ownerDocument, window.document);
});

it("context.dispatchValue respects the document option", () => {
  const document = new JSDOM("").window.document;
  const events = [];
  document.defaultView.Event = class TestEvent extends document.defaultView.Event {
    constructor(type, options) {
      super(type, options);
      events.push(this);
    }
  };
  Plot.lineY([1, 2, 3], {tip: true}).plot({document});
  assert.strictEqual(events.length, 1);
});

it("Plot.tip lays out static annotations without getBBox", () => {
  const document = new JSDOM("").window.document;
  const svg = Plot.tip(["AB\nC"], {
    anchor: "middle",
    frameAnchor: "middle",
    monospace: true,
    fontSize: 20,
    lineHeight: 1.5
  }).plot({document});
  const tip = svg.querySelector("[aria-label=tip]");
  assert.isFalse(tip.hasAttribute("visibility"));
  assert.isTrue(tip.querySelector("path").hasAttribute("d"));
  assert.strictEqual(tip.querySelector("text").getAttribute("transform"), "translate(-12.5,25)");
});

it("Plot.tip sizes the box to the visible text after truncation", () => {
  const document = new JSDOM("").window.document;
  const svg = Plot.tip([{x: "A long sentence"}, {x: "A long sentence with more words"}], {
    x: "x",
    anchor: "top",
    lineWidth: 5
  }).plot({document});
  const [a, b] = svg.querySelectorAll("[aria-label=tip] path");
  assert.isTrue(a.hasAttribute("d"));
  assert.strictEqual(a.getAttribute("d"), b.getAttribute("d"));
  assert.lengthOf(svg.querySelectorAll("[aria-label=tip] title"), 2);
});
