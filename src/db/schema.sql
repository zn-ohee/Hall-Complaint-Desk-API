CREATE TABLE IF NOT EXISTS complaints (
  id SERIAL PRIMARY KEY,
  student_id VARCHAR(7) NOT NULL,
  hall VARCHAR(20) NOT NULL,
  room VARCHAR(10) NOT NULL,
  text TEXT NOT NULL,
  normalized_room TEXT NOT NULL,
  normalized_text TEXT NOT NULL,
  category VARCHAR(20) NOT NULL,
  priority VARCHAR(20) NOT NULL,
  sla_hours INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  assignee VARCHAR(40) DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_complaints_student_status
  ON complaints (student_id, status);

CREATE INDEX IF NOT EXISTS idx_complaints_filters
  ON complaints (hall, category, priority, status);

CREATE INDEX IF NOT EXISTS idx_complaints_status_priority
  ON complaints (status, priority);