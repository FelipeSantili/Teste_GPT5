import { describe, it, expect } from 'vitest';
import { findPath } from '../src/game';

describe('findPath', () => {
  it('finds a simple straight path', () => {
    const dim = 4;
    const holes = new Set<string>();
    const from = [0,0];
    const to = [0,3];
    const path = findPath(dim, holes, from, to);
    expect(path).not.toBeNull();
    expect(path![0]).toEqual([0,0]);
    expect(path![path!.length-1]).toEqual([0,3]);
  });

  it('returns null when blocked by holes', () => {
    const dim = 3;
    const holes = new Set(['0,1','1,0','1,1','2,1']);
    const from = [0,0];
    const to = [2,2];
    const path = findPath(dim, holes, from, to);
    expect(path).toBeNull();
  });
});
