import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { Connection } from "tedious";
import { query } from "../lib/sqlQuery";
import { lifecycle } from "./lifecycle";

const docker = promisify(execFile);
import { enabled, image } from "./config";
const password = () => "Aa9!" + randomBytes(24).toString("hex");
const database = "studio-practice";
const runner = "studio_runner";
async function connect(
  userName: string,
  password: string,
  db: string,
  signal?: AbortSignal,
) {
  const conn = new Connection({
    server: "127.0.0.1",
    authentication: { type: "default", options: { userName, password } },
    options: {
      port: 15437,
      database: db,
      encrypt: true,
      trustServerCertificate: true,
      connectTimeout: 2500,
      requestTimeout: 6000,
      cancelTimeout: 1200,
      useUTC: true,
    },
  });
  try {
    await new Promise<void>((ok, fail) => {
      conn.on("error", fail);
      conn.connect((err) => (err ? fail(err) : ok()));
    });
    signal?.throwIfAborted();
    return conn;
  } catch (e) {
    conn.close();
    throw e;
  }
}
async function remove({ id }: { id: string }) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw Error("Unknown container");
  const stopped = await docker("docker", ["rm", "-f", id], {
    timeout: 15000,
  }).catch(async (err) => {
    if (!String(err.stderr).includes("No such container")) throw err;
  });
  return void stopped;
}
async function start() {
  if (!enabled()) throw Error("Accept the SQL Server Developer licence first.");
  const sa = password(),
    pass = password();
  const result = await docker(
    "docker",
    [
      "run",
      "--rm",
      "--pull=never",
      "-d",
      "--name",
      "studio-sql-dev",
      "--memory=3g",
      "--cpus=2",
      "-p",
      "127.0.0.1:15437:1433",
      "-e",
      "ACCEPT_EULA=Y",
      "-e",
      "MSSQL_PID=Developer",
      "-e",
      "MSSQL_SA_PASSWORD",
      image,
    ],
    { env: { ...process.env, MSSQL_SA_PASSWORD: sa }, timeout: 20000 },
  );
  const id = result.stdout.trim();
  try {
    const until = Date.now() + 35000;
    let admin: Connection | undefined;
    while (Date.now() < until && !admin) {
      try {
        admin = await connect("sa", sa, "master");
      } catch {
        await delay(800);
      }
    }
    if (!admin) throw Error("Database startup timed out");
    const budget = { bytes: 1024 };
    try {
      await query(admin, "CREATE DATABASE [studio-practice]", budget);
      await query(
        admin,
        "CREATE LOGIN [studio_runner] WITH PASSWORD=N'" +
          pass +
          "', DEFAULT_DATABASE=[studio-practice]",
        budget,
      );
      await query(
        admin,
        "USE [studio-practice]; CREATE USER [studio_runner] FOR LOGIN [studio_runner]; GRANT CONNECT TO [studio_runner]",
        budget,
      );
    } finally {
      admin.close();
    }
    return { id, pass };
  } catch (e) {
    await remove({ id });
    throw e;
  }
}
export const engine = lifecycle(start, remove);
export function execute(code: string, setups: string[], signal: AbortSignal) {
  return engine.use(async ({ pass }) => {
    signal.throwIfAborted();
    const db = await connect(runner, pass, database, signal);
    const close = () => db.close();
    signal.addEventListener("abort", close, { once: true });
    const budget = { bytes: 128000 };
    try {
      const guard = await query(
        db,
        "SELECT CASE WHEN USER_NAME()='studio_runner' AND IS_SRVROLEMEMBER('sysadmin')=0 AND IS_MEMBER('db_owner')=0 AND HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE')=0 THEN 1 ELSE 0 END",
        budget,
      );
      if (guard[0]?.rows[0]?.[0] !== 1) throw Error("Incorrect database role");
      const results = [];
      for (const setup of setups) {
        signal.throwIfAborted();
        results.push(
          await query(
            db,
            "SET NOCOUNT ON; SET LOCK_TIMEOUT 2000; SET XACT_ABORT ON; SET TEXTSIZE 32768;\n" +
              setup +
              "\n" +
              code,
            budget,
          ),
        );
      }
      return results;
    } finally {
      signal.removeEventListener("abort", close);
      close();
    }
  });
}
