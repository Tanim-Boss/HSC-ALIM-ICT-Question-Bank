import { describe, expect, it } from 'vitest';

import {
  readCursorStack,
  reconcileCursorStack,
  writeCursorStack,
} from '@/lib/staff-questions/cursor-stack';

function fakeStorage(): Pick<Storage, 'getItem' | 'setItem'> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => (data.has(key) ? data.get(key)! : null),
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe('cursor stack', () => {
  it('round-trips a stack for its fingerprint', () => {
    const storage = fakeStorage();
    writeCursorStack('fp-1', ['a', 'b'], storage);
    expect(readCursorStack('fp-1', storage)).toEqual(['a', 'b']);
  });

  it('returns [] when the fingerprint does not match', () => {
    const storage = fakeStorage();
    writeCursorStack('fp-1', ['a'], storage);
    expect(readCursorStack('fp-2', storage)).toEqual([]);
  });

  it('returns [] on corrupt JSON instead of throwing', () => {
    const storage = fakeStorage();
    storage.setItem('ict-atlas.staff-questions.cursor-stack', '{not json');
    expect(readCursorStack('fp-1', storage)).toEqual([]);
  });

  it('returns [] on structurally invalid payloads', () => {
    const storage = fakeStorage();
    storage.setItem(
      'ict-atlas.staff-questions.cursor-stack',
      JSON.stringify({ fingerprint: 'fp-1', stack: [1, 2, 3] }),
    );
    expect(readCursorStack('fp-1', storage)).toEqual([]);
  });

  it('tolerates storage failures on write', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(() => writeCursorStack('fp-1', ['a'], storage)).not.toThrow();
  });

  it('reconcile trims the stack to the URL cursor position', () => {
    // URL says we are on c2 — anything after it in storage is from an
    // abandoned navigation and must be discarded.
    expect(reconcileCursorStack('fp', 'c2', ['c1', 'c2', 'c3'])).toEqual(['c1', 'c2']);
  });

  it('reconcile returns [] when the URL has no cursor', () => {
    expect(reconcileCursorStack('fp', undefined, ['c1', 'c2'])).toEqual([]);
  });

  it('reconcile returns [] when the URL cursor is unknown to the stack', () => {
    expect(reconcileCursorStack('fp', 'surprise', ['c1', 'c2'])).toEqual([]);
  });
});
