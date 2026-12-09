const request = require('supertest');
const app = require('../../src/app');
const initDb = require('../../src/db/init');
const pool = require('../../src/config/db');

const STUDENT_A = '2003001';
const STUDENT_B = '2003002';
const STUDENT_C = '2003004';

describe('Public test cases (in order after POST /reset)', () => {
  beforeAll(async () => {
    await initDb();
    const res = await request(app).post('/reset');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'reset' });
  });

  afterAll(async () => {
    await pool.end();
  });

  test('1. GET /health -> 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('2. POST /complaints A -> 201 id 1, electrical, high, 24', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_A,
      hall: 'Lalon',
      room: '214',
      text: 'The ceiling fan in my room is not working since morning',
    });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: 1,
      studentId: STUDENT_A,
      hall: 'Lalon',
      room: '214',
      text: 'The ceiling fan in my room is not working since morning',
      category: 'electrical',
      priority: 'high',
      slaHours: 24,
      status: 'open',
      assignee: null,
    });
  });

  test('3. Same body again -> 409 DUPLICATE_COMPLAINT, existingId 1', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_A,
      hall: 'Lalon',
      room: '214',
      text: 'The ceiling fan in my room is not working since morning',
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_COMPLAINT');
    expect(res.body.error.existingId).toBe(1);
  });

  test('4. POST A sparks -> 201 id 2, electrical, urgent, 4', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_A,
      hall: 'Lalon',
      room: '214',
      text: 'Sparks coming from the wall socket near my bed!!',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 2,
      category: 'electrical',
      priority: 'urgent',
      slaHours: 4,
    });
  });

  test('5. POST B wifi -> 201 id 3, internet, medium, 72', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_B,
      hall: 'Zia',
      room: '105',
      text: 'Wifi router is dead in our corridor, internet very slow',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 3,
      category: 'internet',
      priority: 'medium',
      slaHours: 72,
    });
  });

  test('6. POST A garbage -> 201 id 4, cleaning, medium, 72', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_A,
      hall: 'Lalon',
      room: '214',
      text: 'Garbage is piling up near the stairs and it smells bad',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 4,
      category: 'cleaning',
      priority: 'medium',
      slaHours: 72,
    });
  });

  test('7. POST A 4th open complaint -> 429 TOO_MANY_OPEN', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_A,
      hall: 'Lalon',
      room: '214',
      text: 'Tap in bathroom is leaking slowly all day',
    });

    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('TOO_MANY_OPEN');
  });

  test('8. POST invalid body -> 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: '2003003',
      text: 'Hi',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('9. PATCH /complaints/1/status in_progress without assignee -> 409 ASSIGNEE_REQUIRED', async () => {
    const res = await request(app)
      .patch('/complaints/1/status')
      .send({ status: 'in_progress' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ASSIGNEE_REQUIRED');
  });

  test('10. PATCH /complaints/1/assign -> 200 assignee set, status open', async () => {
    const res = await request(app)
      .patch('/complaints/1/assign')
      .send({ assignee: 'Mr. Karim' });

    expect(res.status).toBe(200);
    expect(res.body.assignee).toBe('Mr. Karim');
    expect(res.body.status).toBe('open');
  });

  test('11. PATCH /complaints/1/status in_progress -> 200', async () => {
    const res = await request(app)
      .patch('/complaints/1/status')
      .send({ status: 'in_progress' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('in_progress');
  });

  test('12. PATCH /complaints/1/status closed from in_progress -> 409 INVALID_TRANSITION', async () => {
    const res = await request(app)
      .patch('/complaints/1/status')
      .send({ status: 'closed' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('INVALID_TRANSITION');
  });

  test('13. GET /complaints?sort=priority_desc&limit=2 -> ids [2, 1], total 4', async () => {
    const res = await request(app).get('/complaints?sort=priority_desc&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.data.map((c) => c.id)).toEqual([2, 1]);
    expect(res.body.total).toBe(4);
    expect(res.body.page).toBe(1);
    expect(res.body.limit).toBe(2);
  });

  test('14. GET /complaints?category=plumbing -> empty data, total 0', async () => {
    const res = await request(app).get('/complaints?category=plumbing');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  test('15. GET /stats -> matches 4.5 example', async () => {
    const res = await request(app).get('/stats');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      total: 4,
      byStatus: { open: 3, in_progress: 1, resolved: 0, closed: 0 },
      byCategory: { electrical: 2, plumbing: 0, internet: 1, cleaning: 1, other: 0 },
      byPriority: { urgent: 1, high: 1, medium: 2, low: 0 },
      openUrgent: 1,
    });
  });

  test('16. POST C ceiling fan -> 201 id 5, electrical, high', async () => {
    const res = await request(app).post('/complaints').send({
      studentId: STUDENT_C,
      hall: 'Lalon',
      room: '301',
      text: 'Ceiling fan not working in my room, please fix quickly',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 5,
      category: 'electrical',
      priority: 'high',
      slaHours: 24,
    });
  });

  test('17. GET /complaints/5/similar?k=1 -> id 1 first, score 0-1', async () => {
    const res = await request(app).get('/complaints/5/similar?k=1');

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(5);
    expect(res.body.similar).toHaveLength(1);
    expect(res.body.similar[0].id).toBe(1);
    expect(res.body.similar[0].score).toBeGreaterThanOrEqual(0);
    expect(res.body.similar[0].score).toBeLessThanOrEqual(1);
  });

  test('18. POST /complaints/1/draft-reply en -> valid reply with room 214', async () => {
    const res = await request(app)
      .post('/complaints/1/draft-reply')
      .send({ language: 'en' });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body.language).toBe('en');
    expect(['llm', 'fallback']).toContain(res.body.source);
    expect([...res.body.reply].length).toBeGreaterThanOrEqual(20);
    expect([...res.body.reply].length).toBeLessThanOrEqual(600);
    expect(res.body.reply).toContain('214');
    expect(res.body.reply).not.toContain(STUDENT_A);
  }, 10000);

  test('19. POST /complaints/1/draft-reply bn -> valid Bangla reply with room 214', async () => {
    const res = await request(app)
      .post('/complaints/1/draft-reply')
      .send({ language: 'bn' });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body.language).toBe('bn');
    expect(['llm', 'fallback']).toContain(res.body.source);
    expect([...res.body.reply].length).toBeGreaterThanOrEqual(20);
    expect([...res.body.reply].length).toBeLessThanOrEqual(600);
    expect(res.body.reply).toContain('214');
    expect(res.body.reply).toMatch(/[\u0980-\u09FF]/);
    expect(res.body.reply).not.toContain(STUDENT_A);
  }, 10000);

  test('20. POST /complaints/1/draft-reply fr -> 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/complaints/1/draft-reply')
      .send({ language: 'fr' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('21. GET /complaints/999 -> 404 NOT_FOUND', async () => {
    const res = await request(app).get('/complaints/999');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});