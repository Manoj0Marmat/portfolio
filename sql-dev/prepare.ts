import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { consentFile, image } from "./config";
async function prepare() {
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    console.log(
      "Use only for development and tests. SQL Server licence: https://go.microsoft.com/fwlink/?linkid=857698",
    );
    console.log(
      "Codespaces compute and storage count against your billing account. Stop here unless paid usage is blocked.",
    );
    if (
      (await terminal.question(
        "Type ACCEPT to accept the SQL Server licence and download the Developer image: ",
      )) !== "ACCEPT"
    )
      return;
    execFileSync("docker", ["pull", image], { stdio: "inherit" });
    writeFileSync(consentFile, "Accepted for SQL Server 2022 Developer\n", {
      mode: 0o600,
    });
    console.log("Select Refresh in the development preview to enable Docker.");
  } finally {
    terminal.close();
  }
}
void prepare();
