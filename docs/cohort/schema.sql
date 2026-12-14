BEGIN;
CREATE TABLE IF NOT EXISTS academy_students (
  id uuid PRIMARY KEY,
  alias varchar(32) NOT NULL CHECK (length(alias) BETWEEN 2 AND 32),
  access_hash char(64) NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true,
  adult_confirmed boolean NOT NULL DEFAULT false,
  feature_opt_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS academy_sessions (
  token_hash char(64) PRIMARY KEY,
  student_id uuid REFERENCES academy_students(id) ON DELETE CASCADE,
  role varchar(7) NOT NULL CHECK (role IN ('admin','student')),
  CHECK ((role = 'admin') = (student_id IS NULL)),
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS academy_progress (
  student_id uuid NOT NULL REFERENCES academy_students(id) ON DELETE CASCADE,
  level smallint NOT NULL CHECK (level BETWEEN 0 AND 7),
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, level)
);
CREATE TABLE IF NOT EXISTS academy_login_limits (
  bucket text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  attempts integer NOT NULL CHECK (attempts > 0)
);
COMMIT;
