# Interview Studio SQL

SQLite works without an Azure subscription. No cloud database is created by deploying this app. The native runner is owner-only and requires a dedicated disposable database. It never uses DATABASE_URL or stores credentials in Studio progress.

## Activation

1. Use an eligible active Azure subscription. Confirm the subscription, region and resource group with the owner. Review the [current Microsoft free tier](https://learn.microsoft.com/en-us/azure/azure-sql/database/free-tier). Stop if the free offer, a zero estimate or the pause-until-next-month setting is unavailable. Do not enable paid overages, chargeable add-ons or paid networking.
2. On a dedicated SQL logical server, create a **new** General Purpose serverless database named **studio-practice** through Start free. Choose automatic pause when the monthly allowance is exhausted. Confirm the saved Azure resource has useFreeLimit true and freeLimitExhaustionBehavior AutoPause. This is separate from inactivity pausing. Monitor the remaining vCore allowance. The application cannot cap charges for other Azure or hosting services.
3. Configure TLS connectivity from the backend using approved, restricted egress addresses. Do not allow all internet addresses. If no suitable no-cost connection is available, leave the runner off. Only use a separate database with no personal data or other workloads.
4. In that database create a contained SQL user named **studio_runner** with a unique random password and CONNECT only. Grant no roles, permanent object permissions or server access. The exercises use local #temporary tables. Keep the administrator credential out of the application.
5. Give a separate Entra application Reader access scoped to this database for the Azure Resource Manager check. Store its tenant ID, client ID and secret as **STUDIO_SQL_TENANT**, **STUDIO_SQL_CLIENT**, **STUDIO_SQL_SECRET** in the deployment's private server environment. Set **STUDIO_SQL_RESOURCE_ID** to the complete database resource ID and **STUDIO_SQL_PASSWORD** to the contained user's password. Never commit secrets or send them through chat.
6. Redeploy. Sign in as the owner. Select Azure SQL and run SELECT DB_NAME(), SERVERPROPERTY('EngineEdition'); in SQL playground. Confirm the practice database and Azure SQL Database engine. Test TOP in Syntax trainer and a six-case SQL submission. After closing all sessions verify idle pause in Azure.

## Limits and recovery

The backend checks the matching resource and free-limit behavior before opening a connection. It rejects requests on missing configuration, permission failures or uncertain status. Run one SQL batch without GO. Results are limited to eight sets of 200 rows and 48 columns per case with a shared payload cap. Each query times out after five seconds. There is no live connection pool. SQLite is selectable separately, with its own drafts and step debugger. Azure queries are never silently replayed in another dialect.

If Azure cannot be verified, the quota is exhausted or a supporting service would cost money, use SQLite. To disconnect completely, remove the server settings, redeploy and revoke the dedicated credentials. Manage or remove cloud resources separately in Azure.
