const pool = require('../config/db');
const { escapeLikePattern } = require('../utils/normalize');

function mapRow(row) {
  return {
    id: Number(row.id),
    studentId: row.student_id,
    hall: row.hall,
    room: row.room,
    text: row.text,
    category: row.category,
    priority: row.priority,
    slaHours: Number(row.sla_hours),
    status: row.status,
    assignee: row.assignee,
  };
}

async function findActiveDuplicate({ studentId, hall, normalizedRoom, normalizedText }) {
  const { rows } = await pool.query(
    `SELECT id
     FROM complaints
     WHERE student_id = $1
       AND hall = $2
       AND normalized_room = $3
       AND normalized_text = $4
       AND status <> 'closed'
     ORDER BY id ASC
     LIMIT 1`,
    [studentId, hall, normalizedRoom, normalizedText]
  );
  return rows.length > 0 ? Number(rows[0].id) : null;
}

async function countNonClosedByStudent(studentId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM complaints
     WHERE student_id = $1
       AND status <> 'closed'`,
    [studentId]
  );
  return rows[0].count;
}

async function createComplaint(data) {
  const { rows } = await pool.query(
    `INSERT INTO complaints (
       student_id, hall, room, text,
       normalized_room, normalized_text,
       category, priority, sla_hours, status, assignee
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'open', NULL)
     RETURNING id, student_id, hall, room, text, category, priority, sla_hours, status, assignee`,
    [
      data.studentId,
      data.hall,
      data.room,
      data.text,
      data.normalizedRoom,
      data.normalizedText,
      data.category,
      data.priority,
      data.slaHours,
    ]
  );
  return mapRow(rows[0]);
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT id, student_id, hall, room, text, category, priority, sla_hours, status, assignee
     FROM complaints
     WHERE id = $1`,
    [id]
  );
  return rows.length > 0 ? mapRow(rows[0]) : null;
}

async function listComplaints({ filters, sort, page, limit }) {
  const conditions = [];
  const params = [];

  if (filters.hall) {
    params.push(filters.hall);
    conditions.push(`hall = $${params.length}`);
  }
  if (filters.category) {
    params.push(filters.category);
    conditions.push(`category = $${params.length}`);
  }
  if (filters.priority) {
    params.push(filters.priority);
    conditions.push(`priority = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }
  if (filters.q !== undefined && filters.q.length > 0) {
    params.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`text ILIKE $${params.length} ESCAPE '\\'`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'ORDER BY id ASC';
  if (sort === 'id_desc') {
    orderBy = 'ORDER BY id DESC';
  } else if (sort === 'priority_desc') {
    orderBy = `ORDER BY CASE priority
      WHEN 'urgent' THEN 1
      WHEN 'high' THEN 2
      WHEN 'medium' THEN 3
      WHEN 'low' THEN 4
      ELSE 5
    END ASC, id ASC`;
  }

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM complaints ${whereClause}`,
    params
  );
  const total = countResult.rows[0].total;

  const offset = (page - 1) * limit;
  const dataParams = [...params, limit, offset];
  const dataResult = await pool.query(
    `SELECT id, student_id, hall, room, text, category, priority, sla_hours, status, assignee
     FROM complaints
     ${whereClause}
     ${orderBy}
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    dataParams
  );

  return {
    data: dataResult.rows.map(mapRow),
    page,
    limit,
    total,
  };
}

module.exports = {
  findActiveDuplicate,
  countNonClosedByStudent,
  createComplaint,
  findById,
  listComplaints,
  updateAssignee,
  updateStatus,
  getStats,
  findAllForSimilarity
};

async function updateAssignee(id, assignee) {
  const { rows } = await pool.query(
    `UPDATE complaints
     SET assignee = $2
     WHERE id = $1
     RETURNING id, student_id, hall, room, text, category, priority, sla_hours, status, assignee`,
    [id, assignee]
  );
  return rows.length > 0 ? mapRow(rows[0]) : null;
}

async function updateStatus(id, status) {
  const { rows } = await pool.query(
    `UPDATE complaints
     SET status = $2
     WHERE id = $1
     RETURNING id, student_id, hall, room, text, category, priority, sla_hours, status, assignee`,
    [id, status]
  );
  return rows.length > 0 ? mapRow(rows[0]) : null;
}

async function getStats() {
  const { rows } = await pool.query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'open')::int AS status_open,
      COUNT(*) FILTER (WHERE status = 'in_progress')::int AS status_in_progress,
      COUNT(*) FILTER (WHERE status = 'resolved')::int AS status_resolved,
      COUNT(*) FILTER (WHERE status = 'closed')::int AS status_closed,
      COUNT(*) FILTER (WHERE category = 'electrical')::int AS cat_electrical,
      COUNT(*) FILTER (WHERE category = 'plumbing')::int AS cat_plumbing,
      COUNT(*) FILTER (WHERE category = 'internet')::int AS cat_internet,
      COUNT(*) FILTER (WHERE category = 'cleaning')::int AS cat_cleaning,
      COUNT(*) FILTER (WHERE category = 'other')::int AS cat_other,
      COUNT(*) FILTER (WHERE priority = 'urgent')::int AS prio_urgent,
      COUNT(*) FILTER (WHERE priority = 'high')::int AS prio_high,
      COUNT(*) FILTER (WHERE priority = 'medium')::int AS prio_medium,
      COUNT(*) FILTER (WHERE priority = 'low')::int AS prio_low,
      COUNT(*) FILTER (WHERE priority = 'urgent' AND status IN ('open', 'in_progress'))::int AS open_urgent
    FROM complaints
  `);

  const r = rows[0];
  return {
    total: r.total,
    byStatus: {
      open: r.status_open,
      in_progress: r.status_in_progress,
      resolved: r.status_resolved,
      closed: r.status_closed,
    },
    byCategory: {
      electrical: r.cat_electrical,
      plumbing: r.cat_plumbing,
      internet: r.cat_internet,
      cleaning: r.cat_cleaning,
      other: r.cat_other,
    },
    byPriority: {
      urgent: r.prio_urgent,
      high: r.prio_high,
      medium: r.prio_medium,
      low: r.prio_low,
    },
    openUrgent: r.open_urgent,
  };
}

async function findAllForSimilarity() {
  const { rows } = await pool.query(
    `SELECT id, text
     FROM complaints
     ORDER BY id ASC`
  );
  return rows.map((r) => ({
    id: Number(r.id),
    text: r.text,
  }));
}