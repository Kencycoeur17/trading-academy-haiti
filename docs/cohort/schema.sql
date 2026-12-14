BEGIN;
CREATE SCHEMA IF NOT EXISTS academy_private;
REVOKE ALL ON SCHEMA academy_private FROM PUBLIC, anon, authenticated, service_role;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'academy_runtime') THEN
    CREATE ROLE academy_runtime NOLOGIN NOINHERIT NOCREATEDB NOCREATEROLE;
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS academy_private.academy_students (
  id uuid PRIMARY KEY,
  alias varchar(32) NOT NULL CHECK (length(alias) BETWEEN 2 AND 32),
  access_hash char(64) NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true,
  adult_confirmed boolean NOT NULL DEFAULT false,
  feature_opt_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS academy_private.academy_sessions (
  token_hash char(64) PRIMARY KEY,
  student_id uuid REFERENCES academy_private.academy_students(id) ON DELETE CASCADE,
  role varchar(7) NOT NULL CHECK (role IN ('admin','student')),
  CHECK ((role = 'admin') = (student_id IS NULL)),
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS academy_private.academy_progress (
  student_id uuid NOT NULL REFERENCES academy_private.academy_students(id) ON DELETE CASCADE,
  level smallint NOT NULL CHECK (level BETWEEN 0 AND 7),
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, level)
);
CREATE TABLE IF NOT EXISTS academy_private.academy_login_limits (
  bucket text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  attempts integer NOT NULL CHECK (attempts > 0)
);

CREATE TABLE IF NOT EXISTS academy_private.academy_quiz_summary (
  student_id uuid NOT NULL REFERENCES academy_private.academy_students(id) ON DELETE CASCADE,
  level smallint NOT NULL CHECK (level BETWEEN 0 AND 7),
  attempts integer NOT NULL CHECK (attempts > 0),
  best_percent smallint NOT NULL CHECK (best_percent BETWEEN 0 AND 100),
  last_percent smallint NOT NULL CHECK (last_percent BETWEEN 0 AND 100),
  last_attempt_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, level)
);
CREATE INDEX IF NOT EXISTS academy_sessions_student_idx ON academy_private.academy_sessions(student_id);
CREATE INDEX IF NOT EXISTS academy_sessions_expiry_idx ON academy_private.academy_sessions(expires_at);
GRANT USAGE ON SCHEMA academy_private TO academy_runtime;
REVOKE ALL ON ALL TABLES IN SCHEMA academy_private FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA academy_private TO academy_runtime;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['academy_students','academy_sessions','academy_progress','academy_login_limits','academy_quiz_summary'] LOOP
    EXECUTE format('ALTER TABLE academy_private.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS academy_server_access ON academy_private.%I', t);
    EXECUTE format('CREATE POLICY academy_server_access ON academy_private.%I TO academy_runtime USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;
COMMIT;
