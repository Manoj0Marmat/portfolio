import { spawn } from "node:child_process";
import { openSync, closeSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const url = "http://127.0.0.1:" + (process.env.STUDIO_TEST_PORT || 4317);
async function ready() {
  try {
    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(1500),
    });
    return response.ok && (await response.text()).includes("<title>Studio SQL development</title>");
  } catch {
    return false;
  }
}

// An editor reconnect must leave a running preview and its database alone.
if (!(await ready())) {
  const log = join(homedir(), ".studio-sql-dev.log");
  const fd = openSync(log, "a", 0o600);
  const child = spawn(process.execPath, ["--import", "tsx", "sql-dev/server.ts"], {
    detached: true,
    stdio: ["ignore", fd, fd],
    windowsHide: true,
  });
  closeSync(fd);
  child.unref();
  const deadline = Date.now() + 45000;
  while (!(await ready())) {
    if (child.exitCode !== null || child.signalCode || Date.now() >= deadline) {
      throw new Error("SQL preview failed to start. See " + log);
    }
    await delay(500);
  }
  console.log("Started Studio SQL preview", child.pid);
}
