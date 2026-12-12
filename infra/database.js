import { Client } from "pg";

const CONNECTION_TIMEOUT_MS = 5000;

// Returns a connected client. Whoever calls it must close it with `end()`.
export async function getNewClient() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
  });

  await client.connect();
  return client;
}

export async function query(queryObject) {
  const client = await getNewClient();

  try {
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}
