import * as Plot from "@observablehq/plot";
import {test} from "test/plot";

test(function projectionAngle() {
  return Plot.plot({
    projection: {type: "equal-earth", angle: 11},
    marks: [Plot.graticule(), Plot.sphere()]
  });
});
