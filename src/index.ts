import type { GeoJSON, Polygon } from 'geojson';
import { encodeHash, findHashesInside } from './services/GeohashService.ts';

export type ParentGeohashList = string[];

export type Point = [lon: number, lat: number];

export type BBox = [minLon: number, minLat: number, maxLon: number, maxLat: number];

export type OptimizationOptions =
  | {
      enabled: true;
      maxParents: number;
    }
  | {
      enabled: false;
      maxParents?: number;
    };

const MIN_PRECISION = 1;

function bboxToPolygon(bbox: BBox): Polygon {
  const [minLon, minLat, maxLon, maxLat] = bbox;
  return {
    type: 'Polygon',
    coordinates: [
      [
        [minLon, minLat],
        [maxLon, minLat],
        [maxLon, maxLat],
        [minLon, maxLat],
        [minLon, minLat],
      ],
    ],
  };
}

/**
 * Finds common parent geohashes from points, geohashes, bounding boxes, or GeoJSON shapes.
 */
export class ParentFinder {
  readonly precision: number;
  readonly optimization: OptimizationOptions;

  /**
   * Creates an instance of ParentFinder.
   *
   * @param parentPrecision Initial parent precision
   * @param optimization Optional optimization configuration
   */
  constructor(parentPrecision: number, optimization?: OptimizationOptions) {
    this.precision = parentPrecision;
    this.optimization = optimization ?? { enabled: false };
  }

  /**
   * Finds common parents from an array of `[lon, lat]` points.
   *
   * @param points Array of `[lon, lat]` coordinates
   * @returns Array of parent geohashes
   */
  fromPoints(points: readonly Point[]): ParentGeohashList {
    const parents = new Set<string>();
    for (const [lon, lat] of points) {
      parents.add(encodeHash(lat, lon, this.precision));
    }

    const result = Array.from(parents);
    if (this.shouldOptimize(result)) {
      return new ParentFinder(this.precision - 1, this.optimization).fromPoints(points);
    }
    return result;
  }

  /**
   * Finds common parents from an array of geohashes.
   *
   * @param hashes List of geohashes
   * @returns Array of parent geohashes
   */
  fromGeohashes(hashes: readonly string[]): ParentGeohashList {
    const parents = new Set<string>();
    for (const hash of hashes) {
      parents.add(hash.slice(0, this.precision));
    }

    const result = Array.from(parents);
    if (this.shouldOptimize(result)) {
      return new ParentFinder(this.precision - 1, this.optimization).fromGeohashes(hashes);
    }
    return result;
  }

  /**
   * Finds common parents from a bounding box `[minLon, minLat, maxLon, maxLat]`.
   *
   * @param bbox Bounding box in `[minLon, minLat, maxLon, maxLat]` order
   * @returns List of parent geohashes
   */
  fromBBox(bbox: BBox): ParentGeohashList {
    return this.fromPolygon(bboxToPolygon(bbox));
  }

  /**
   * Finds common parents from a GeoJSON shape.
   *
   * @param inputPolygon GeoJSON shape (FeatureCollection, Feature, or Geometry)
   * @returns List of parent geohashes
   */
  fromPolygon(inputPolygon: GeoJSON): ParentGeohashList {
    const parents = findHashesInside(inputPolygon, this.precision);
    if (this.shouldOptimize(parents)) {
      return new ParentFinder(this.precision - 1, this.optimization).fromPolygon(inputPolygon);
    }
    return parents;
  }

  private shouldOptimize(parents: ParentGeohashList): boolean {
    return (
      this.optimization.enabled &&
      this.precision > MIN_PRECISION &&
      parents.length > this.optimization.maxParents
    );
  }
}

export default ParentFinder;
