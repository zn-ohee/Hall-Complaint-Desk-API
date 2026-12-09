const { findSimilarComplaints } = require('../../src/services/similarity.service');

describe('similarity.service', () => {
  test('returns empty list when there are no other complaints', () => {
    const target = { id: 1, text: 'The ceiling fan in my room is not working' };
    expect(findSimilarComplaints(target, [target], 3)).toEqual([]);
  });

  test('scores identical texts >= 0.9 across halls', () => {
    const c1 = { id: 1, text: 'The ceiling fan in my room is not working' };
    const c2 = { id: 2, text: 'The ceiling fan in my room is not working' };
    const results = findSimilarComplaints(c2, [c1, c2], 3);

    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(1);
    expect(results[0].score).toBeGreaterThanOrEqual(0.9);
    expect(results[0].score).toBeLessThanOrEqual(1);
  });

  test('ranks near-duplicate above unrelated complaints', () => {
    const complaints = [
      { id: 1, text: 'The ceiling fan in my room is not working since morning' },
      { id: 2, text: 'Sparks coming from the wall socket near my bed!!' },
      { id: 3, text: 'Wifi router is dead in our corridor, internet very slow' },
      { id: 4, text: 'Garbage is piling up near the stairs and it smells bad' },
      { id: 5, text: 'Ceiling fan not working in my room, please fix quickly' },
    ];

    const results = findSimilarComplaints(complaints[4], complaints, 1);
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(1);
    expect(results[0].score).toBeGreaterThan(0);
    expect(results[0].score).toBeLessThanOrEqual(1);
  });

  test('breaks ties by lower id and never includes itself', () => {
    const complaints = [
      { id: 1, text: 'Water pipe leaking' },
      { id: 2, text: 'Water pipe leaking' },
      { id: 3, text: 'Water pipe leaking' },
    ];

    const results = findSimilarComplaints(complaints[2], complaints, 2);
    expect(results.map((r) => r.id)).toEqual([1, 2]);
  });

  test('handles identical Bangla complaints with score >= 0.9', () => {
    const c1 = { id: 1, text: 'আমার রুমের পাখা কাজ করছে না' };
    const c2 = { id: 2, text: 'আমার রুমের পাখা কাজ করছে না' };
    const results = findSimilarComplaints(c2, [c1, c2], 3);

    expect(results[0].score).toBeGreaterThanOrEqual(0.9);
  });
});