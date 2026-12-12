import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const PORT = 3001;
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 250;

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

// Starts the production server (`next start`) built by `next build`, waits
// until it answers, and returns a teardown function that shuts it down.
export default async function setup({ provide }) {
  // `next start` does not read `.env.development`. The server and the test
  // workers inherit these variables; ones already set are kept.
  process.loadEnvFile(".env.development");

  const server = spawn(process.execPath, [nextBin, "start", "-p", PORT], {
    stdio: ["ignore", "inherit", "inherit"],
  });

  const exited = new Promise((resolve) => server.once("exit", resolve));

  try {
    await waitForServer(exited);
  } catch (error) {
    server.kill();
    throw error;
  }

  provide("baseUrl", BASE_URL);

  return async function teardown() {
    if (server.exitCode === null) {
      server.kill();
      await exited;
    }
  };
}

async function waitForServer(exited) {
  let serverExited = false;
  exited.then(() => {
    serverExited = true;
  });

  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (serverExited) {
      throw new Error(
        "O servidor Next.js encerrou antes de ficar pronto. Rodou `next build`?",
      );
    }

    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
  }

  throw new Error(
    `O servidor Next.js não respondeu em ${STARTUP_TIMEOUT_MS / 1000}s.`,
  );
}
