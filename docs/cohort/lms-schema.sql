CREATE TABLE IF NOT EXISTS academy_private.lms_courses (
 id uuid PRIMARY KEY, draft jsonb NOT NULL CHECK(jsonb_typeof(draft)='object'),
 published jsonb CHECK(published IS NULL OR jsonb_typeof(published)='object'),
 version integer NOT NULL DEFAULT 0 CHECK(version>=0), updated_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz, archived_at timestamptz
);
CREATE TABLE IF NOT EXISTS academy_private.lms_groups (
 id uuid PRIMARY KEY, name varchar(80) NOT NULL CHECK(length(btrim(name)) BETWEEN 3 AND 80), description varchar(500) NOT NULL DEFAULT '',
 starts_on date NOT NULL, ends_on date NOT NULL CHECK(ends_on>=starts_on), status text NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','active','closed')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS academy_private.lms_members (
 student_id uuid PRIMARY KEY REFERENCES academy_private.academy_students(id) ON DELETE CASCADE, group_id uuid NOT NULL REFERENCES academy_private.lms_groups(id), assigned_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lms_members_group_idx ON academy_private.lms_members(group_id);
CREATE TABLE IF NOT EXISTS academy_private.lms_events (
 id uuid PRIMARY KEY, group_id uuid REFERENCES academy_private.lms_groups(id), title varchar(100) NOT NULL CHECK(length(btrim(title)) BETWEEN 3 AND 100),
 description varchar(600) NOT NULL DEFAULT '', kind text NOT NULL CHECK(kind IN ('lesson','workshop','exam','meeting')), starts_at timestamptz NOT NULL,
 ends_at timestamptz NOT NULL CHECK(ends_at>starts_at), created_at timestamptz NOT NULL DEFAULT now(), canceled_at timestamptz
);
CREATE INDEX IF NOT EXISTS lms_events_start_idx ON academy_private.lms_events(starts_at);
CREATE TABLE IF NOT EXISTS academy_private.lms_exams (
 id uuid PRIMARY KEY, student_id uuid NOT NULL REFERENCES academy_private.academy_students(id), questions jsonb NOT NULL CHECK(jsonb_typeof(questions)='array'),
 status text NOT NULL DEFAULT 'started' CHECK(status IN ('started','failed','pending','rejected','approved','revoked')), started_at timestamptz NOT NULL DEFAULT now(), submitted_at timestamptz,
 score integer CHECK(score>=0), total integer NOT NULL CHECK(total BETWEEN 20 AND 60), reviewed_at timestamptz, review_note varchar(600), certificate_id uuid UNIQUE, certificate_alias varchar(32),
 CHECK(score IS NULL OR score<=total), CHECK(status NOT IN ('approved','revoked') OR (certificate_id IS NOT NULL AND certificate_alias IS NOT NULL AND reviewed_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS lms_exams_student_idx ON academy_private.lms_exams(student_id,started_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS lms_exams_one_open_idx ON academy_private.lms_exams(student_id) WHERE status IN ('started','pending','approved');
CREATE TABLE IF NOT EXISTS academy_private.lms_reads (
 owner text NOT NULL CHECK(length(owner)<=50), item text NOT NULL CHECK(length(item)<=100), read_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(owner,item)
);
CREATE TABLE IF NOT EXISTS academy_private.lms_practice (
 student_id uuid NOT NULL REFERENCES academy_private.academy_students(id) ON DELETE CASCADE, course_id uuid NOT NULL REFERENCES academy_private.lms_courses(id),
 version integer NOT NULL, attempts integer NOT NULL DEFAULT 1 CHECK(attempts>0), best_percent integer NOT NULL CHECK(best_percent BETWEEN 0 AND 100),
 last_percent integer NOT NULL CHECK(last_percent BETWEEN 0 AND 100), updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(student_id,course_id,version)
);
DO $$ DECLARE t text; BEGIN
 FOREACH t IN ARRAY ARRAY['lms_courses','lms_groups','lms_members','lms_events','lms_exams','lms_reads','lms_practice'] LOOP
 EXECUTE format('ALTER TABLE academy_private.%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON academy_private.%I FROM PUBLIC, anon, authenticated, service_role',t);
 EXECUTE format('GRANT SELECT, INSERT, UPDATE ON academy_private.%I TO academy_runtime',t);
 EXECUTE format('DROP POLICY IF EXISTS academy_server_access ON academy_private.%I',t);
 EXECUTE format('CREATE POLICY academy_server_access ON academy_private.%I TO academy_runtime USING (true) WITH CHECK (true)',t);
 END LOOP;
END $$;
GRANT DELETE ON academy_private.lms_members TO academy_runtime;
