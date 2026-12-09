const { tokenize, triageComplaint } = require('../../src/services/triage.service');

describe('triage.service', () => {
  test('tokenizes ASCII letters/digits and splits on punctuation & Bangla', () => {
    expect(tokenize('Sparks!! from wall-socket (রুম 214)')).toEqual([
      'sparks',
      'from',
      'wall',
      'socket',
      '214',
    ]);
  });

  test('matches public test cases accurately', () => {
    expect(
      triageComplaint('The ceiling fan in my room is not working since morning')
    ).toEqual({ category: 'electrical', priority: 'high', slaHours: 24 });

    expect(
      triageComplaint('Sparks coming from the wall socket near my bed!!')
    ).toEqual({ category: 'electrical', priority: 'urgent', slaHours: 4 });

    expect(
      triageComplaint('Wifi router is dead in our corridor, internet very slow')
    ).toEqual({ category: 'internet', priority: 'medium', slaHours: 72 });

    expect(
      triageComplaint('Garbage is piling up near the stairs and it smells bad')
    ).toEqual({ category: 'cleaning', priority: 'medium', slaHours: 72 });
  });

  test('enforces whole-token matching (ignores substrings inside longer words)', () => {
    expect(triageComplaint('My roommate is a fanatic about shocking movies')).toEqual({
      category: 'other',
      priority: 'low',
      slaHours: 168,
    });

    expect(triageComplaint('There is a gasoline can near the hallway')).toEqual({
      category: 'other',
      priority: 'low',
      slaHours: 168,
    });
  });

  test('applies category precedence: electrical > plumbing > internet > cleaning > other', () => {
    expect(triageComplaint('Water is leaking onto the electric switch and wifi')).toEqual({
      category: 'electrical',
      priority: 'medium',
      slaHours: 72,
    });

    expect(triageComplaint('Dirty toilet drain and bad smell with slow internet')).toEqual({
      category: 'plumbing',
      priority: 'medium',
      slaHours: 72,
    });
  });

  test('applies priority precedence: urgent > high > medium > low', () => {
    expect(triageComplaint('Pipe burst and now flooding the whole corridor!')).toEqual({
      category: 'plumbing',
      priority: 'urgent',
      slaHours: 4,
    });

    expect(triageComplaint('NO POWER! Since morning, totally broken.')).toEqual({
      category: 'electrical',
      priority: 'high',
      slaHours: 24,
    });
  });

  test('matches consecutive-token phrases across punctuation', () => {
    expect(triageComplaint('Sink has no... water since yesterday')).toEqual({
      category: 'plumbing',
      priority: 'high',
      slaHours: 24,
    });
  });

  test('assigns Bangla-only text to other / low (168h)', () => {
    expect(triageComplaint('আমার রুমের জানালাটা ঠিকমতো বন্ধ হয় না')).toEqual({
      category: 'other',
      priority: 'low',
      slaHours: 168,
    });
  });
});