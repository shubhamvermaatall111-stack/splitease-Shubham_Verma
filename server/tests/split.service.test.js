import { computeEqualShares, validateCustomShares, buildSplits } from '../src/services/split.service.js';

describe('split.service', () => {
  describe('computeEqualShares', () => {
    it('splits an evenly divisible amount exactly', () => {
      const shares = computeEqualShares(1000, ['a', 'b', 'c', 'd']);
      expect(shares.map((s) => s.shareMinor)).toEqual([250, 250, 250, 250]);
    });

    it('distributes the remainder so shares always sum to the total', () => {
      const shares = computeEqualShares(1000, ['a', 'b', 'c']);
      const total = shares.reduce((sum, s) => sum + s.shareMinor, 0);
      expect(total).toBe(1000);
      expect(shares.map((s) => s.shareMinor)).toEqual([334, 333, 333]);
    });

    it('handles a 1 minor-unit total across many people', () => {
      const shares = computeEqualShares(1, ['a', 'b', 'c']);
      const total = shares.reduce((sum, s) => sum + s.shareMinor, 0);
      expect(total).toBe(1);
      expect(shares.filter((s) => s.shareMinor === 1)).toHaveLength(1);
    });

    it('rejects non-positive amounts', () => {
      expect(() => computeEqualShares(0, ['a'])).toThrow();
      expect(() => computeEqualShares(-5, ['a'])).toThrow();
    });

    it('rejects an empty participant list', () => {
      expect(() => computeEqualShares(100, [])).toThrow();
    });
  });

  describe('validateCustomShares', () => {
    it('accepts shares that sum exactly to the amount', () => {
      const shares = validateCustomShares(1000, [
        { participant: 'a', shareMinor: 700 },
        { participant: 'b', shareMinor: 300 },
      ]);
      expect(shares).toHaveLength(2);
    });

    it('rejects shares that do not sum to the amount', () => {
      expect(() =>
        validateCustomShares(1000, [
          { participant: 'a', shareMinor: 700 },
          { participant: 'b', shareMinor: 200 },
        ])
      ).toThrow(/must add up/);
    });

    it('rejects a duplicated participant', () => {
      expect(() =>
        validateCustomShares(1000, [
          { participant: 'a', shareMinor: 500 },
          { participant: 'a', shareMinor: 500 },
        ])
      ).toThrow(/once/);
    });
  });

  describe('buildSplits', () => {
    it('routes to equal shares by default', () => {
      const splits = buildSplits({ amountMinor: 900, splitType: 'equal', participantIds: ['x', 'y', 'z'] });
      expect(splits.map((s) => s.shareMinor)).toEqual([300, 300, 300]);
    });

    it('routes to custom shares when requested', () => {
      const splits = buildSplits({
        amountMinor: 900,
        splitType: 'custom',
        customShares: [
          { participant: 'x', shareMinor: 600 },
          { participant: 'y', shareMinor: 300 },
        ],
      });
      expect(splits).toHaveLength(2);
    });
  });
});
