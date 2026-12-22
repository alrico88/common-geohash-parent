# common-geohash-parent

Find common parent geohashes from points, geohashes, bounding boxes, or GeoJSON shapes.

Powered by [`geohashcover`](https://github.com/alrico88/geohashcover) and [`ngeohash`](https://github.com/sunng87/node-geohash).

## Installation

```bash
npm i common-geohash-parent
```

Supports both ESM and CommonJS with TypeScript declarations. Requires Node.js `>=22`.

## Usage

### ESM

```ts
import { ParentFinder, type BBox } from 'common-geohash-parent';

const bbox: BBox = [-3.944092, 40.241799, -3.261566, 40.779502];
const finder = new ParentFinder(4);
const parents = finder.fromBBox(bbox);
```

Default import is also supported:

```ts
import ParentFinder from 'common-geohash-parent';
```

### CommonJS

```js
const { ParentFinder } = require('common-geohash-parent');

const finder = new ParentFinder(5, { enabled: true, maxParents: 2 });
const parents = finder.fromPoints([
  [-3.701313989865374, 40.42444132659549],
  [-3.6962489531032854, 40.42460467545006],
]);
// ['ezjmg']
```

### Examples

**From geohashes with automatic precision optimization:**

```ts
import { ParentFinder } from 'common-geohash-parent';

const finder = new ParentFinder(5, { enabled: true, maxParents: 1 });
const parents = finder.fromGeohashes(['ezjmg1', 'ezjmf9']);
// ['ezjm']
```

**From any GeoJSON shape:**

```ts
import { ParentFinder } from 'common-geohash-parent';

const finder = new ParentFinder(5, { enabled: true, maxParents: 2 });
const parents = finder.fromPolygon({
  type: 'Polygon',
  coordinates: [
    [
      [-3.729, 40.458],
      [-3.774, 40.418],
      [-3.664, 40.458],
      [-3.693, 40.477],
      [-3.729, 40.458],
    ],
  ],
});
```

## API

### Types

- `ParentGeohashList`: `string[]`
- `Point`: `[lon: number, lat: number]`
- `BBox`: `[minLon: number, minLat: number, maxLon: number, maxLat: number]`
- `OptimizationOptions`:
  ```ts
  type OptimizationOptions =
    | { enabled: true; maxParents: number }
    | { enabled: false; maxParents?: number };
  ```

### `new ParentFinder(parentPrecision, optimization?)`

| Param             | Type                  | Description                                                                                                                 |
| ----------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `parentPrecision` | `number`              | Initial parent geohash precision (`1`–`12`).                                                                                |
| `optimization`    | `OptimizationOptions` | Optional. When `enabled` is `true`, precision is reduced (down to `1`) until the number of parents is at most `maxParents`. |

### Methods

All methods are synchronous and return `ParentGeohashList` (`string[]`).

| Method                      | Param          | Type                | Description                                                                                    |
| --------------------------- | -------------- | ------------------- | ---------------------------------------------------------------------------------------------- |
| `fromPoints(points)`        | `points`       | `readonly Point[]`  | Finds common parent geohashes for an array of `[lon, lat]` coordinates.                        |
| `fromGeohashes(hashes)`     | `hashes`       | `readonly string[]` | Finds common parent geohashes by truncating and deduplicating geohash strings.                 |
| `fromBBox(bbox)`            | `bbox`         | `BBox`              | Finds common parent geohashes covering `[minLon, minLat, maxLon, maxLat]`.                     |
| `fromPolygon(inputPolygon)` | `inputPolygon` | `GeoJSON`           | Finds common parent geohashes covering any GeoJSON (`FeatureCollection`, `Feature`, Geometry). |

## Migrating from v0.x

- `fromBBox` and `fromPolygon` are now **synchronous** (returning `string[]` instead of `Promise<string[]>`) thanks to migrating from `shape2geohash` to [`geohashcover`](https://github.com/alrico88/geohashcover).
- Ships dual **ESM + CJS** builds with full TypeScript types. Requires Node.js `>=22`.

## Development

Use Bun `1.5.0` (pinned in `package.json`).

```bash
bun install --frozen-lockfile
bun run check
bun run coverage
bun run build
bun run check:pkg
```

## License

[MIT](./LICENSE) © Alberto Rico
