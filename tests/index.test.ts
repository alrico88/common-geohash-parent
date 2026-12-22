import type { FeatureCollection, GeoJSON, Polygon } from 'geojson';
import { describe, expect, expectTypeOf, test } from 'vitest';
import ParentFinder, {
  ParentFinder as NamedParentFinder,
  type BBox,
  type OptimizationOptions,
  type ParentGeohashList,
  type Point,
} from '../src/index.ts';

const arrayOfPointsSameParent: Point[] = [
  [-3.701313989865374, 40.42444132659549],
  [-3.6962489531032854, 40.42460467545006],
];

const arrayOfPointsMultipleParents: Point[] = [
  [-3.701313989865374, 40.42444132659549],
  [-3.6962489531032854, 40.42460467545006],
  [14.596210700037997, 47.010225655683485],
];

const testGeoJSON: FeatureCollection<Polygon> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-3.7291717529296875, 40.45844200118894],
            [-3.7296867370605464, 40.4579195465031],
            [-3.719558715820312, 40.45295602435479],
            [-3.769512176513672, 40.45517659274668],
            [-3.774662017822266, 40.41820110334611],
            [-3.712348937988281, 40.42473535424809],
            [-3.6646270751953125, 40.45805016055547],
            [-3.693981170654297, 40.47750881660339],
            [-3.7291717529296875, 40.45844200118894],
          ],
        ],
      },
    },
  ],
};

const testBBox: BBox = [-3.944092, 40.241799, -3.261566, 40.779502];

describe('ParentFinder', () => {
  test('exports both default and named ParentFinder', () => {
    expect(ParentFinder).toBe(NamedParentFinder);
  });

  test('defaults optimization to disabled when omitted', () => {
    const finder = new ParentFinder(5);
    expect(finder.precision).toBe(5);
    expect(finder.optimization).toStrictEqual({ enabled: false });
  });

  test('accepts explicit disabled optimization options', () => {
    const finder = new ParentFinder(5, { enabled: false });
    expect(finder.fromPoints(arrayOfPointsMultipleParents)).toHaveLength(2);
  });

  describe('fromPoints', () => {
    test('returns empty array for empty points list', () => {
      const finder = new ParentFinder(5);
      expect(finder.fromPoints([])).toStrictEqual([]);
    });

    test('returns single parent geohash when points share the same parent', () => {
      const finder = new ParentFinder(5);
      expect(finder.fromPoints(arrayOfPointsSameParent)).toStrictEqual(['ezjmg']);
    });

    test('returns multiple parent geohashes when points span different parents', () => {
      const finder = new ParentFinder(5);
      expect(finder.fromPoints(arrayOfPointsMultipleParents).length).toBeGreaterThan(1);
    });

    test('stops reducing precision at 1 when impossible to reach maxParents', () => {
      const finder = new ParentFinder(7, {
        enabled: true,
        maxParents: 1,
      });
      expect(finder.fromPoints(arrayOfPointsMultipleParents)).toStrictEqual(['e', 'u']);
    });

    test('does not reduce precision when already at precision 1', () => {
      const finder = new ParentFinder(1, {
        enabled: true,
        maxParents: 1,
      });
      expect(finder.fromPoints(arrayOfPointsMultipleParents)).toStrictEqual(['e', 'u']);
    });
  });

  describe('fromGeohashes', () => {
    test('returns empty array for empty geohashes list', () => {
      const finder = new ParentFinder(5);
      expect(finder.fromGeohashes([])).toStrictEqual([]);
    });

    test('returns common parent geohash for geohashes sharing a prefix', () => {
      const finder = new ParentFinder(5);
      expect(finder.fromGeohashes(['ezjmg1', 'ezjmg9', 'ezjmgx'])).toStrictEqual(['ezjmg']);
    });

    test('reduces precision when optimization is enabled and parents exceed maxParents', () => {
      const finder = new ParentFinder(5, {
        enabled: true,
        maxParents: 1,
      });
      expect(finder.fromGeohashes(['ezjmg1', 'ezjmf9'])).toStrictEqual(['ezjm']);
    });

    test('keeps initial precision when parents are within maxParents', () => {
      const finder = new ParentFinder(5, {
        enabled: true,
        maxParents: 2,
      });
      expect(finder.fromGeohashes(['ezjmg1', 'ezjmf9'])).toStrictEqual(['ezjmg', 'ezjmf']);
    });
  });

  describe('fromPolygon', () => {
    const geojsonShapes: Array<{ label: string; shape: GeoJSON }> = [
      { label: 'FeatureCollection', shape: testGeoJSON },
      { label: 'Feature', shape: testGeoJSON.features[0] },
      { label: 'Polygon geometry', shape: testGeoJSON.features[0].geometry },
    ];

    test.for(geojsonShapes)(
      'returns consistent parent geohashes for $label',
      ({ shape }, { expect: localExpect }) => {
        const finder = new ParentFinder(5);
        const expected = finder.fromPolygon(testGeoJSON);
        const result = finder.fromPolygon(shape);
        localExpect(result.length).toBeGreaterThan(1);
        localExpect(result).toStrictEqual(expected);
      }
    );

    test('respects maxParents when optimization is enabled', () => {
      const finder = new ParentFinder(5, {
        enabled: true,
        maxParents: 2,
      });
      const data = finder.fromPolygon(testGeoJSON);
      expect(data.length).toBeLessThanOrEqual(2);
    });
  });

  describe('fromBBox', () => {
    test('returns parent geohashes covering a bounding box', () => {
      const finder = new ParentFinder(4);
      const data = finder.fromBBox(testBBox);
      expect(data.length).toBeGreaterThan(1);
      expect(data.every((hash) => hash.length === 4)).toBe(true);
    });

    test('respects maxParents when optimization is enabled', () => {
      const finder = new ParentFinder(5, {
        enabled: true,
        maxParents: 4,
      });
      const data = finder.fromBBox(testBBox);
      expect(data.length).toBeLessThanOrEqual(4);
    });
  });

  describe('types', () => {
    test('exposes strongly-typed synchronous methods', () => {
      expectTypeOf<ParentFinder['fromPoints']>().returns.toEqualTypeOf<ParentGeohashList>();
      expectTypeOf<ParentFinder['fromGeohashes']>().returns.toEqualTypeOf<ParentGeohashList>();
      expectTypeOf<ParentFinder['fromBBox']>().returns.toEqualTypeOf<ParentGeohashList>();
      expectTypeOf<ParentFinder['fromPolygon']>().returns.toEqualTypeOf<ParentGeohashList>();
      expectTypeOf<ParentFinder['optimization']>().toEqualTypeOf<OptimizationOptions>();
    });
  });
});
