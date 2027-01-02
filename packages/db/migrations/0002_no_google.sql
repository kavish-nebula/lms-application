-- 0002 No Google: signing in with a Google account was taken out before anyone could use it, so nothing is lost.
-- Why: specs/004-backend-sign-in/spec.md, clarifications of 2026-12-31.

ALTER TABLE users DROP COLUMN google_id;
