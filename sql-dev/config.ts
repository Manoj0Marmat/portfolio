import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
export const image = "mcr.microsoft.com/mssql/server:2022-latest";
export const consentFile = join(homedir(), ".studio-sql-2022-eula");
export const enabled = () =>
  process.env.STUDIO_ACCEPT_MSSQL_EULA === "Y" || existsSync(consentFile);
