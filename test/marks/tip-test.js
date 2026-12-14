import {assert, it} from "vitest";
import * as Plot from "@observablehq/plot";
import {timeFormat, utcFormat} from "d3";

it("tip formats both ends of an interval in the associated scale’s time zone", () => {
  const start = new Date(2024, 3, 8, 9);
  const end = new Date(2024, 3, 8, 10);
  const tip = Plot.tip([{start, end}], {x1: "start", x2: "end", frameAnchor: "middle", lineWidth: 100});
  const text = (type) => tip.plot({x: {type}}).querySelector("[aria-label=tip] text").textContent;
  const local = timeFormat("%Y-%m-%dT%H:%M%Z");
  assert.include(text("time"), `${local(start)}–${local(end)}`);
  assert.include(text("utc"), `${Plot.formatIsoDate(start)}–${Plot.formatIsoDate(end)}`);
});

it("tip uses local time only for default formats on time scales", () => {
  const date = new Date(2024, 0, 1, 0, 5, 0, 123);
  const text = (y) =>
    Plot.tip([{date}], {y: "date", format: {y}})
      .plot({y: {type: "time"}})
      .querySelector("[aria-label=tip] text").textContent;
  assert.include(text(true), timeFormat("%Y-%m-%dT%H:%M:%S.%L%Z")(date));
  assert.include(text("%H:%M"), utcFormat("%H:%M")(date));
  assert.include(
    text((d) => d.toISOString()),
    date.toISOString()
  );
});
