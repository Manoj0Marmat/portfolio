# Private SQL development workspace

This workspace exercises the portfolio's SQL components using a disposable SQL Server Developer container or the browser's SQLite worker. Only use it to develop and test this repository. It does not serve requests from Vercel. See [GitHub Codespaces terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#codespaces).

## Cost boundary

No action in this repository creates a Codespace. Use local Docker if you cannot verify cloud billing. Before creating or resuming a Codespace, confirm the personal account pays for it, has included usage remaining and has no valid payment method on file. Otherwise do not start it for a zero-spend setup. A notification alone cannot cap charges. Check [GitHub billing](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces) for both compute and storage. Do not enable prebuilds, paid overages or automatic creation.

## Run locally

Use Node 22+, npm, and Docker Engine with Linux x86-64 containers. Allow 3 GB for SQL Server plus room for Node and the OS. Run these commands from the repository root.

1. Run `npm ci`.
2. Run `npm run sql:prepare`. Review the licence prompt before accepting. This pulls Microsoft's SQL Server 2022 image and records your acceptance in your home directory. Without it, SQLite remains usable.
3. Run `npm run sql:dev` and open http://127.0.0.1:4317. The preview is for a trusted single-user machine. Keep the port private. No production tokens or database settings are needed.

## Codespaces development preview

After confirming the billing boundary above, use the repository dev container on a two-core personal Codespace. Set a short Codespaces idle timeout in your GitHub settings. The workspace runs npm ci on creation and starts the preview on workspace start. Run `npm run sql:prepare` once in the development terminal, then refresh the preview. If the Docker cache is cleared, repeat preparation. Open port 4317 from the Ports tab with **Private** visibility and your own GitHub login. Never forward port 15437. Do not share the environment or set portfolio secrets.

## Test the SQL modes

1. Choose Docker SQL Server and run `SELECT @@VERSION AS Engine;` in SQL playground. The first native query starts a disposable container. The runner uses a restricted login, short timeouts, a fresh connection per request, and local temporary tables. Use a single batch without GO. If startup fails, select SQLite and retry with the SQLite version of the query.
2. In Syntax trainer, compare a T-SQL lesson with the SQLite version. Each engine has its own draft. Switching engines never replays SQL automatically.
3. In the private portfolio Studio, open SQL practice and select **Export SQL exercises**. The file contains six prompts, cases, and solutions. Keep it out of source control. In this development preview open SQL practice and import that file. Try Inspect case, Run and Submit. The step debugger uses SQLite.
4. Select **Stop database** when done. The preview removes its own container after five minutes without a native operation. This timer requires a running preview process. It does not stop GitHub billing or delete a Codespace. If interrupted, check Docker for a leftover studio-sql-dev container before restarting.
5. Stop the Codespace separately via GitHub. Stopped workspaces consume storage. Save any development changes and remove the Codespace when no longer needed. Imported fixtures and drafts live in this browser's local storage, separate from production progress.

## Validation

Run `node --experimental-strip-types --test tests/*.test.mjs`. Lifecycle tests use doubles. A real SQL Server image and a Codespaces account are required for integration checks of those environments.
With Docker prepared and the preview database stopped, run `npm run sql:smoke` in the workspace terminal. This checks the SQL Server version, restricted identity, native lessons and isolation of six temporary tables. It removes its test container when finished.
