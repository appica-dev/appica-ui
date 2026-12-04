# Charts and data visualization

The library has 1 chart component, `Sparkline`. Every larger chart is a recipe on appica.dev: Recharts 3
drawn with the library's tokens, through 1 file copied into the project, the chart layer. Charts are opt-in.
Most Appica UI projects have none, and some already use another chart library.

## Contents

- [Decide first](#decide-first)
- [Set up](#set-up)
- [Recipes](#recipes)
- [Series colors](#series-colors)
- [Tooltip](#tooltip)
- [Recharts 3, where it differs from version 2](#recharts-3-where-it-differs-from-version-2)
- [Server Components](#server-components)
- [When a page cannot be fetched](#when-a-page-cannot-be-fetched)

## Decide first

Take the first line that fits.

1. **Nobody asked for a chart, and the screen works without one.** Say nothing about charts. Do not install
   Recharts or add the chart layer on your own initiative.
2. **A small trend in a tile or a table row** is `Sparkline`. **A quota** is `Meter`. Neither needs a chart
   library.
3. **A real chart is needed**: the user asks for one, or the screen cannot be built without it. Read
   `package.json` and the imports of any chart code the project has, then:
   - **Recharts is installed.** Use the recipes. If the project has no chart layer yet (`components/chart.tsx`
     or its equivalent), add it first.
   - **Any other library that draws charts is in use.** Keep it. Build the chart with that library, color it
     with the series colors below, and mention the recipes once, as an option. Migrate nothing unless asked.
     This applies to every chart library, known or not: `echarts`, `chart.js`, `apexcharts`, `highcharts`,
     `d3`, `@visx/*` and `@nivo/*` are examples, not the list.
   - **No chart library.** Suggest Recharts with the Appica UI recipes and say why in 1 sentence: the charts
     are already designed to match the components and take their colors from the same tokens. Then stop and
     wait for a yes before installing anything. If the user names a different library, use theirs.
4. **Never hand-roll an SVG chart, and never write Recharts from memory.** Fetch the recipe page.

## Set up

Once the user has agreed to Recharts:

1. Install `recharts` and `react-is`, with `react-is` at the same version as `react`. Recharts needs the 2 to
   match.
2. Fetch `https://appica.dev/ui/components/react/charts.md` and save the chart layer it contains as
   `components/chart.tsx`. Recipes import it as `@/components/chart`. It exports `Chart` (the frame),
   `ChartTooltip`, `ChartLegend`, `useChartMotion`, `chartColors` and `chartMarks`.

## Recipes

Fetch the page for the chart you need and adapt 1 of its examples. Each is a complete file.

| Chart | Page |
| --- | --- |
| The chart layer, colors, tooltip, motion, states | `https://appica.dev/ui/components/react/charts.md` |
| Area: gradient, stacked, comparison, forecast band, step | `https://appica.dev/ui/components/react/area-chart.md` |
| Line: multiple, dots, reference line, legend toggles | `https://appica.dev/ui/components/react/line-chart.md` |
| Bar: stacked, grouped, horizontal ranking, diverging | `https://appica.dev/ui/components/react/bar-chart.md` |
| Pie: donut with a total, half donut, legend | `https://appica.dev/ui/components/react/pie-chart.md` |
| Radial: gauge, progress rings | `https://appica.dev/ui/components/react/radial-chart.md` |
| Radar | `https://appica.dev/ui/components/react/radar-chart.md` |
| Scatter and bubble | `https://appica.dev/ui/components/react/scatter-chart.md` |
| Funnel | `https://appica.dev/ui/components/react/funnel-chart.md` |
| Sankey | `https://appica.dev/ui/components/react/sankey-chart.md` |
| Treemap | `https://appica.dev/ui/components/react/treemap.md` |
| Heatmap: cohort table, calendar grid. No chart library | `https://appica.dev/ui/components/react/heatmap.md` |

2 measures on different scales are 2 charts, never 2 y axes.

## Series colors

A series takes `var(--chart-1)` to `var(--chart-5)`, always in that order: blue (secondary), emerald
(success), orange (warning), sky (info), red (error). In the chart layer they are `chartColors[0]` to
`chartColors[4]`, and the utilities are `fill-chart-1`, `bg-chart-1` and so on.

- Take the slots in order. Never place slot 3 beside slot 5, or slot 1 beside slot 4: those pairs are too
  close. On a scatter chart, where any 2 points can touch, use slots 1 to 3 only.
- 5 series at most. Group a sixth as "Other" in `var(--foreground-subtle)`. Never cycle or invent a color.
- When the data is a status, meaning beats order: succeeded is `--chart-2`, pending `--chart-3`, failed
  `--chart-5`.
- Tints are `-soft` and `-subtle` of the same family (`var(--secondary-soft)`), never a made-up opacity.
- Text never takes a series color. A chart with 2 or more series has a legend, and every chart has a tooltip.

**When the installed version has no `--chart-1`.** Search `node_modules/@appica/ui-react/styles.css` for it.
Inside `Chart`, `chartColors` already carries stand-ins. Anywhere else, write the step each token points at as
its fallback. The step changes with the theme: `var(--chart-1, var(--secondary-strong))` in light,
`var(--chart-1, var(--secondary-emphasis))` under `.dark`.

| Slot | Light | Under `.dark` |
| --- | --- | --- |
| `--chart-1` | `--secondary-strong` | `--secondary-emphasis` |
| `--chart-2` | `--success-strong` | `--success-emphasis` |
| `--chart-3` | `--warning-strong` | `--warning-emphasis` |
| `--chart-4` | `--info-strong` | `--info-emphasis` |
| `--chart-5` | `--error-strong` | `--error-emphasis` |

The family's base token (`--secondary`) is a different step and is not a series color.

**With another chart library.** `var(--chart-1)` works only where the library writes the color string to the
DOM unchanged, as an SVG attribute or an inline style. A library that parses colors itself, or draws on
canvas, cannot resolve a CSS variable. Give it computed values: read each token with `getComputedStyle` at
runtime, and read them again when the theme changes. The tokens are `oklch()` colors, so for a library that
takes only hex or `rgb()`, paint the value on a 1px canvas and read the pixel back. When in doubt about which
kind a library is, use computed values.

## Tooltip

`<Tooltip content={<ChartTooltip />} />`. `variant` is `solid` (default), `glass` or `inverse`, and
`indicator` is `dot`, `line` or `dashed`. Format values with `Intl` through `formatValue` and `formatLabel`.

## Recharts 3, where it differs from version 2

- No `ResponsiveContainer`: put `responsive` on the chart and wrap it in `Chart`, which sizes it. `Sankey` and
  `Treemap` take no `responsive` and are sized by `Chart` alone.
- No `<Cell>`: put `fill` on the data row, or use `shape`.
- No `activeIndex`: use `defaultIndex`, `active` and `trigger` on `Tooltip`.
- `width="auto"` on `YAxis`, not a fixed width. `<BarStack radius>` rounds a stack, not `radius` on its top bar.
- Always pass the color to a series as `stroke` or `fill`. Without one, the theme assigns colors by the sorted
  `dataKey` names, not by JSX order.
- Name a chart with `aria-label`. The `title` prop also shows as a native browser tooltip.
- Leave `isAnimationActive` alone and spread `useChartMotion()` on each series. It already follows reduced
  motion.
- A chart is not mirrored in right-to-left. `Chart` keeps the plot left-to-right: add no `rtl:` variant and no
  `reversed` axis.

## Server Components

Recharts draws in the browser, and on the server a chart is an empty box of its size. So a chart is a
`'use client'` component that takes its data as props, and the Server Component around it reads the data
inside `Suspense`, with a `Skeleton` of the chart's height as the fallback.

## When a page cannot be fetched

Say so, then build from the rules in this file and the types in `node_modules/recharts/types/`. Do not
reproduce another chart kit from memory.
