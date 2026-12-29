<script setup>

import * as Plot from "@observablehq/plot";
import {ref} from "vue";

const group = ref(true);
const readings = [
  {day: 1, station: "North", temperature: 5},
  {day: 2, station: "South", temperature: 16},
  {day: 3, station: "North", temperature: 7},
  {day: 4, station: "South", temperature: 15},
  {day: 5, station: "North", temperature: 6},
  {day: 6, station: "South", temperature: 18}
];

</script>

# Series and the z channel

The **z** channel tells Plot which observations belong to the same series. For a [line](../marks/line.md), Plot connects the points that have the same **z** value.

Suppose two weather stations take turns reporting the temperature. The dots below show all six readings. With **z** set to *station*, the North line connects days 1, 3 and 5. The South line connects days 2, 4 and 6.

<p>
  <label class="label-input">
    Group by station
    <input type="checkbox" v-model="group">
  </label>
</p>

:::plot
```js
Plot.plot({
  x: {ticks: 5},
  y: {ticks: 5},
  color: {legend: true},
  marks: [
    Plot.lineY(readings, {x: "day", y: "temperature", z: group ? "station" : null}),
    Plot.dot(readings, {x: "day", y: "temperature", fill: "station"})
  ]
})
```
:::

Uncheck *Group by station* to set **z** to null. Now a single line connects all the readings in input order. The jump from 5 to 16 degrees between days 1 and 2 looks like a sudden warming, but the two readings were taken at different stations.

```js
readings = [
  {day: 1, station: "North", temperature: 5},
  {day: 2, station: "South", temperature: 16},
  {day: 3, station: "North", temperature: 7},
  {day: 4, station: "South", temperature: 15},
  {day: 5, station: "North", temperature: 6},
  {day: 6, station: "South", temperature: 18}
]
```

Grouping preserves the order of observations within each series. If the readings arrive out of order, [sort](../transforms/sort.md) them by day before drawing the lines.

## Grouping by color

The line above uses **z** to group the readings and the dots use **fill** to color them. To color the lines by station, you can specify **stroke** on the line itself. Here **z** defaults to the **stroke** channel, so the same field controls both grouping and color.

:::plot
```js
Plot.lineY(readings, {x: "day", y: "temperature", stroke: "station"}).plot({
  x: {ticks: 5},
  y: {ticks: 5},
  color: {legend: true}
})
```
:::

You can also specify **z** explicitly when color and grouping have different meanings. See the [line mark](../marks/line.md) for examples of lines that change color within a series. The [area mark](../marks/area.md) and [window transform](../transforms/window.md) also use **z** to identify series.
