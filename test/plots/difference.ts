import * as Plot from "@observablehq/plot";
import * as d3 from "d3";
import {test} from "test/plot";

async function readStocks(start = 0, end = Infinity) {
  return (
    await Promise.all(
      ["AAPL", "GOOG"].map((symbol) =>
        d3.csv<any>(`data/${symbol.toLowerCase()}.csv`, (d, i) =>
          start <= i && i < end ? ((d.Symbol = symbol), d3.autoType(d)) : null
        )
      )
    )
  ).flat();
}

// Here we compare the normalized performance of Apple and Google stock; green
// represents Apple outperforming, while blue represents Google outperforming.
test(async function differenceY() {
  const stocks = await readStocks();
  return Plot.plot({
    marks: [
      Plot.differenceY(
        stocks,
        Plot.normalizeY(
          Plot.groupX(
            {y1: Plot.find((d) => d.Symbol === "GOOG"), y2: Plot.find((d) => d.Symbol === "AAPL")},
            {x: "Date", y: "Close", tip: true}
          )
        )
      )
    ]
  });
});

test(async function differenceYRandom() {
  const random = d3.randomLcg(42);
  let sum = 3;
  const cumsum = () => (sum += random() - 0.5);
  return Plot.differenceY({length: 60}, {y1: cumsum, y2: cumsum, curve: "natural", tip: true}).plot();
});

test(async function differenceYCurve() {
  const stocks = await readStocks(60, 100);
  return Plot.plot({
    marks: [
      Plot.differenceY(
        stocks,
        Plot.normalizeY(
          Plot.groupX(
            {y1: Plot.find((d) => d.Symbol === "GOOG"), y2: Plot.find((d) => d.Symbol === "AAPL")},
            {x: "Date", y: "Close", curve: "cardinal", tension: 0.1}
          )
        )
      )
    ]
  });
});

test(async function differenceYVariable() {
  const stocks = await readStocks();
  return Plot.plot({
    marks: [
      Plot.differenceY(
        stocks,
        Plot.normalizeY(
          Plot.groupX(
            {y1: Plot.find((d) => d.Symbol === "GOOG"), y2: Plot.find((d) => d.Symbol === "AAPL")},
            {x: "Date", y: "Close", negativeFill: "#eee", positiveFill: ([d]) => d.Date.getUTCFullYear()}
          )
        )
      )
    ]
  });
});

test(async function differenceYClip() {
  const gistemp = await d3.csv<any>("data/gistemp.csv", d3.autoType);
  return Plot.differenceY(gistemp, Plot.windowY(28, {x: "Date", y: "Anomaly", clip: "frame"})).plot({
    x: {insetLeft: -50}
  });
});

test(async function differenceYClipVariable() {
  const stocks = await readStocks();
  return Plot.plot({
    marks: [
      Plot.differenceY(
        stocks,
        Plot.normalizeY(
          Plot.groupX(
            {y1: Plot.find((d) => d.Symbol === "GOOG"), y2: Plot.find((d) => d.Symbol === "AAPL")},
            {x: "Date", y: "Close", negativeFill: "#eee", positiveFill: ([d]) => d.Date.getUTCFullYear(), clip: true}
          )
        )
      )
    ]
  });
});

test(async function differenceYConstant() {
  const aapl = await d3.csv<any>("data/aapl.csv", d3.autoType);
  return Plot.differenceY(aapl, {x: "Date", y1: 115, y2: "Close"}).plot();
});

test(async function differenceYOrdinal() {
  const random = d3.randomLcg(42);
  return Plot.plot({
    marks: [
      Plot.differenceY(
        {length: 30},
        {
          y1: () => "ABCDE"[(random() * 5) | 0],
          y2: () => "ABCDE"[(random() * 5) | 0]
        }
      )
    ]
  });
});

test(async function differenceYOrdinalFlip() {
  const random = d3.randomLcg(42);
  return Plot.plot({
    y: {reverse: true},
    marks: [
      Plot.differenceY(
        {length: 30},
        {
          y1: () => "ABCDE"[(random() * 5) | 0],
          y2: () => "ABCDE"[(random() * 5) | 0]
        }
      )
    ]
  });
});

test(async function differenceYReverse() {
  const gistemp = await d3.csv<any>("data/gistemp.csv", d3.autoType);
  return Plot.differenceY(gistemp, Plot.windowY(28, {x: "Date", y: "Anomaly"})).plot({y: {reverse: true}});
});

test(async function differenceYZero() {
  const gistemp = await d3.csv<any>("data/gistemp.csv", d3.autoType);
  return Plot.differenceY(gistemp, Plot.windowY(28, {x: "Date", y: "Anomaly"})).plot();
});

test(async function differenceYNegative() {
  const gistemp = await d3.csv<any>("data/gistemp.csv", d3.autoType);
  return Plot.differenceY(gistemp, Plot.windowY(28, {x: "Date", positiveFill: "none", y: "Anomaly"})).plot();
});

test(async function differenceY1() {
  const aapl = await d3.csv<any>("data/aapl.csv", d3.autoType);
  return Plot.differenceY(
    aapl,
    Plot.shiftX("year", {
      x: "Date",
      y: "Close",
      positiveFillOpacity: 0.2,
      positiveFill: "currentColor",
      negativeFillOpacity: 0.8,
      negativeFill: "red"
    })
  ).plot();
});

test(async function differenceFilterX() {
  const aapl = await d3.csv<any>("data/aapl.csv", d3.autoType);
  const goog = await d3.csv<any>("data/goog.csv", d3.autoType);
  const x = aapl.map((d, i) => (200 <= i && i < 400 ? NaN : d.Date));
  const y1 = goog.map((d, i, data) => d.Close / data[0].Close);
  const y2 = aapl.map((d, i, data) => d.Close / data[0].Close);
  return Plot.differenceY(aapl, {x, y1, y2}).plot();
});

test(async function differenceFilterY1() {
  const aapl = await d3.csv<any>("data/aapl.csv", d3.autoType);
  const goog = await d3.csv<any>("data/goog.csv", d3.autoType);
  const x = aapl.map((d) => d.Date);
  const y1 = goog.map((d, i, data) => d.Close / data[0].Close);
  const y2 = aapl.map((d, i, data) => (200 <= i && i < 400 ? NaN : d.Close / data[0].Close));
  return Plot.differenceY(aapl, {x, y1, y2}).plot();
});

test(async function differenceFilterY2() {
  const aapl = await d3.csv<any>("data/aapl.csv", d3.autoType);
  const goog = await d3.csv<any>("data/goog.csv", d3.autoType);
  const x = aapl.map((d) => d.Date);
  const y1 = goog.map((d, i, data) => (200 <= i && i < 400 ? NaN : d.Close / data[0].Close));
  const y2 = aapl.map((d, i, data) => d.Close / data[0].Close);
  return Plot.differenceY(aapl, {x, y1, y2}).plot();
});

test(async function differenceX() {
  const random = d3.randomNormal.source(d3.randomLcg(22))();
  return Plot.differenceX({length: 100}, Plot.mapX("cumsum", {x1: random, x2: random, curve: "basis"})).plot({
    height: 600,
    y: {reverse: true}
  });
});

// prettier-ignore
const years = [{year: 1995, value: 0.2}, {year: 1996, value: -0.5}, {year: 1997, value: -0.6}, {year: 1998, value: 0.9}, {year: 1999, value: 0}, {year: 2000, value: -0.6}, {year: 2001, value: 0.1}, {year: 2002, value: 0.4}, {year: 2003, value: 0.6}, {year: 2004, value: -0.1}, {year: 2005, value: 0.7}, {year: 2006, value: -0.4}, {year: 2007, value: 0.7}, {year: 2008, value: -0.6}, {year: 2009, value: -0.3}, {year: 2010, value: 0.3}, {year: 2011, value: -0.4}, {year: 2012, value: -0.2}, {year: 2013, value: 0.8}, {year: 2014, value: 0}];

test(async function differenceYInterval() {
  return Plot.plot({
    marks: [
      Plot.lineY(years, {x: "year", y: "value", interval: 1}),
      Plot.differenceY(years, {x: "year", y: "value", interval: 1}),
      Plot.areaY(years, {x: "year", y: "value", interval: 1, fillOpacity: 0.2})
    ]
  });
});

test(async function differenceXInterval() {
  const data = years.filter((d) => d.year !== 2005);
  return Plot.plot({
    marks: [
      Plot.lineX(data, {y: "year", x: "value", interval: 1}),
      Plot.differenceX(data, {y: "year", x: "value", interval: 1}),
      Plot.areaX(data, {y: "year", x: "value", interval: 1, fillOpacity: 0.2})
    ]
  });
});

test(async function differenceYIntervalReduce() {
  const data = years.filter((d) => d.year !== 2005);
  return Plot.differenceY(data, {x: "year", y1: (d) => d.value / 2, y2: "value", interval: 1, reduce: "sum"}).plot();
});

const yearsSeries = [
  ...years.map((d) => ({...d, series: "a"})),
  ...years.filter((d) => d.year !== 2005).map((d) => ({...d, value: d.value / 2, series: "b"}))
];

test(async function differenceYIntervalZ() {
  return Plot.differenceY(yearsSeries, {x: "year", y: "value", z: "series", interval: 1}).plot();
});

test(async function differenceYIntervalStroke() {
  return Plot.differenceY(yearsSeries, {x: "year", y: "value", stroke: "series", interval: 1}).plot();
});

test(async function differenceYIntervalShift() {
  return Plot.differenceY(years, Plot.shiftX(2, {x: "year", y: "value", interval: 1})).plot();
});
