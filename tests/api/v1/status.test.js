import { describe, expect, inject, test } from "vitest";
import { getNewClient, query } from "../../../infra/database";

const baseUrl = inject("baseUrl");

async function getStatus() {
  const response = await fetch(`${baseUrl}/api/v1/status`);
  return { response, body: await response.json() };
}

describe("GET /api/v1/status", () => {
  test("retorna a data e a hora atual", async () => {
    const before = Date.now();
    const { response, body } = await getStatus();
    const after = Date.now();

    expect(response.status).toBe(200);

    const updatedAt = new Date(body.updated_at);
    expect(updatedAt.toISOString()).toBe(body.updated_at);
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(after);
  });

  test("retorna a versão e o máximo de conexões do banco", async () => {
    const { body } = await getStatus();
    const { database } = body.dependencies;
    const result = await query("SHOW max_connections");

    expect(database.version).toBe("19.0");
    expect(database.max_connections).toBe(
      Number(result.rows[0].max_connections),
    );
  });

  // Has no `expect` on purpose, to see the ESLint check fail.
  test("responde em JSON", async () => {
    await getStatus();
  });

  test("conta as conexões abertas no banco", async () => {
    const clients = [];

    try {
      for (let i = 0; i < 3; i++) {
        clients.push(await getNewClient());
      }

      const { body } = await getStatus();
      const { opened_connections } = body.dependencies.database;

      // The 3 above plus the one the route itself uses. Other programs, such
      // as a local `psql`, may add more.
      expect(opened_connections).toBeTypeOf("number");
      expect(opened_connections).toBeGreaterThanOrEqual(4);
    } finally {
      await Promise.all(clients.map((client) => client.end()));
    }
  });
});
