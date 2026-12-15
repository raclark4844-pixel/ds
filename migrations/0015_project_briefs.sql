-- Tables /api/project-brief reads and writes. Idempotent. Apply on an isolated
-- database before enabling the route; do not run this file against production from CI.

CREATE TABLE IF NOT EXISTS project_reports (
  project_id text NOT NULL,
  report_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, report_id)
);

CREATE TABLE IF NOT EXISTS project_brief_rate_limits (
  project_id text NOT NULL,
  bucket timestamptz NOT NULL,
  requests integer NOT NULL,
  PRIMARY KEY (project_id, bucket)
);

CREATE TABLE IF NOT EXISTS consent_events (
  id text PRIMARY KEY,
  project_id text NOT NULL,
  submission_id text NOT NULL,
  report_id text,
  type text NOT NULL,
  value boolean NOT NULL,
  disclosure_text text NOT NULL,
  disclosure_version text NOT NULL,
  occurred_at timestamptz NOT NULL,
  source_origin text NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (project_id, report_id) REFERENCES project_reports (project_id, report_id)
);

CREATE INDEX IF NOT EXISTS consent_events_project_submission_idx
  ON consent_events (project_id, submission_id);

CREATE TABLE IF NOT EXISTS project_briefs (
  project_id text NOT NULL,
  submission_id text NOT NULL,
  report_id text,
  consent_event_id text NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, submission_id),
  FOREIGN KEY (consent_event_id) REFERENCES consent_events (id),
  FOREIGN KEY (project_id, report_id) REFERENCES project_reports (project_id, report_id)
);

CREATE INDEX IF NOT EXISTS project_briefs_consent_event_idx
  ON project_briefs (consent_event_id);

CREATE TABLE IF NOT EXISTS project_handoffs (
  project_id text NOT NULL,
  report_id text,
  submission_id text NOT NULL,
  consent_event_id text NOT NULL,
  payload jsonb NOT NULL,
  crm_status text NOT NULL CHECK (crm_status IN ('pending', 'crm_sent', 'crm_failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, submission_id),
  FOREIGN KEY (consent_event_id) REFERENCES consent_events (id),
  FOREIGN KEY (project_id, report_id) REFERENCES project_reports (project_id, report_id)
);

CREATE INDEX IF NOT EXISTS project_handoffs_scope_idx
  ON project_handoffs (project_id, report_id, submission_id, consent_event_id);

CREATE OR REPLACE FUNCTION consent_events_reject_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'consent_events is append-only';
END;
$$;

DROP TRIGGER IF EXISTS consent_events_append_only ON consent_events;
CREATE TRIGGER consent_events_append_only
  BEFORE UPDATE OR DELETE ON consent_events
  FOR EACH ROW
  EXECUTE FUNCTION consent_events_reject_change();

REVOKE UPDATE, DELETE ON TABLE consent_events FROM PUBLIC;
