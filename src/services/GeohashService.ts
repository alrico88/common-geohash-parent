import type { GeoJSON } from 'geojson';
import { toGeohashes } from 'geohashcover';
import ngeohash from 'ngeohash';

const { encode } = ngeohash;

/**
 * Encodes a geohash from latitude and longitude.
 *
 * @param lat Latitude
 * @param lon Longitude
 * @param precision Desired geohash length
 * @returns Encoded geohash
 */
export function encodeHash(lat: number, lon: number, precision: number): string {
  return encode(lat, lon, precision);
}

/**
 * Finds the list of geohashes inside a GeoJSON shape.
 *
 * @param inputPolygon The GeoJSON input
 * @param precision Desired geohash length
 * @returns List of geohashes covering the shape
 */
export function findHashesInside(inputPolygon: GeoJSON, precision: number): string[] {
  return toGeohashes(inputPolygon, {
    precision,
  });
}
