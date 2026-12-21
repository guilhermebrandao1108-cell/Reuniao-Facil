BEGIN;
CREATE TABLE IF NOT EXISTS users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text UNIQUE NOT NULL,
 salt text NOT NULL, password_hash bytea NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token text PRIMARY KEY,
 owner uuid NOT NULL REFERENCES users ON DELETE CASCADE,
 expires timestamptz NOT NULL DEFAULT (now()+interval '8 hours')
);
CREATE INDEX IF NOT EXISTS sessions_exp ON sessions (expires);
CREATE TABLE IF NOT EXISTS vault (
 owner uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
 version int NOT NULL DEFAULT 0, meetings jsonb NOT NULL DEFAULT '[]'::jsonb,
 CONSTRAINT array_only CHECK(jsonb_typeof(meetings)='array')
);
COMMIT;
