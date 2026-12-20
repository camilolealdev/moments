-- PostgreSQL maintenance only. Schedule independently (e.g. hourly), even without traffic.
-- The application writes fixed-width UTC timestamps using Date.toISOString().
DELETE FROM momentitos_cards
WHERE created_at <= to_char((now() AT TIME ZONE 'UTC') - interval '365 days', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
DELETE FROM momentitos_creations
WHERE expires_at <= to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
DELETE FROM momentitos_rate_limits
WHERE expires_at <= to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
