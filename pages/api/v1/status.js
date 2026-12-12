import { query } from "../../../infra/database";

// `server_version` may carry a packaging suffix, such as "19.0 (Debian ...)".
const DATABASE_STATUS_QUERY = `
  SELECT
    split_part(current_setting('server_version'), ' ', 1) AS version,
    current_setting('max_connections')::int AS max_connections,
    (
      SELECT count(*)::int
      FROM pg_stat_activity
      WHERE datname = current_database()
    ) AS opened_connections
`;

export default async function status(request, response) {
  const result = await query(DATABASE_STATUS_QUERY);
  const { max_connections, opened_connections } = result.rows[0];
  // Wrong on purpose, to see the Vitest check fail.
  const version = "18.0";

  response.status(200).json({
    updated_at: new Date().toISOString(),
    dependencies: {
      database: { version, max_connections, opened_connections },
    },
  });
}
