-- Fixes "permission denied for schema public" (42501) on inserts like
-- createWebhookInbox's `webhook_sessions` insert. Every prior migration
-- granted privileges on individual tables/functions to service_role, but
-- none granted USAGE on the public schema itself — which Postgres requires
-- before a role can look up any object inside that schema, independent of
-- what object-level grants it holds. This is schema-wide, so it covers the
-- webhook, bin-lookup-cache, and temp-email tables/functions alike.
GRANT USAGE ON SCHEMA public TO service_role;
