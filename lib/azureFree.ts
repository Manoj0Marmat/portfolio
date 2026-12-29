export function freeOnly(resource: unknown, expectedId: string) {
  const db = resource as {
    id?: string;
    properties?: {
      useFreeLimit?: boolean;
      freeLimitExhaustionBehavior?: string;
      status?: string;
    };
  };
  return (
    !!expectedId &&
    db?.id?.toLowerCase() === expectedId.toLowerCase() &&
    db.properties?.useFreeLimit === true &&
    db.properties.freeLimitExhaustionBehavior === "AutoPause" &&
    ["Online", "Paused", "Resuming"].includes(db.properties.status ?? "")
  );
}

export function azureConfig() {
  const {
    STUDIO_SQL_RESOURCE_ID: id,
    STUDIO_SQL_PASSWORD: password,
    STUDIO_SQL_TENANT: tenant,
    STUDIO_SQL_CLIENT: client,
    STUDIO_SQL_SECRET: secret,
  } = process.env;
  const match = id?.match(
    /^\/subscriptions\/[a-f0-9-]{36}\/resourceGroups\/[a-z0-9._()-]+\/providers\/Microsoft\.Sql\/servers\/([a-z0-9-]+)\/databases\/(studio-practice)$/i,
  );
  if (
    !id ||
    !match ||
    !password ||
    !tenant ||
    !client ||
    !secret ||
    !/^[a-f0-9-]{36}$/i.test(tenant)
  )
    return null;
  return {
    id,
    password,
    tenant,
    client,
    secret,
    server: match[1] + ".database.windows.net",
    database: match[2],
  };
}

export async function verifyFree(
  c: NonNullable<ReturnType<typeof azureConfig>>,
  signal: AbortSignal,
) {
  const auth = await fetch(
    "https://login.microsoftonline.com/" + c.tenant + "/oauth2/v2.0/token",
    {
      method: "POST",
      cache: "no-store",
      signal,
      body: new URLSearchParams({
        client_id: c.client,
        client_secret: c.secret,
        grant_type: "client_credentials",
        scope: "https://management.azure.com/.default",
      }),
    },
  );
  if (!auth.ok) return false;
  const token = (await auth.json()).access_token;
  if (!token) return false;
  const response = await fetch(
    "https://management.azure.com" + c.id + "?api-version=2025-01-01",
    {
      cache: "no-store",
      signal,
      headers: { Authorization: "Bearer " + token },
    },
  );
  return response.ok && freeOnly(await response.json(), c.id);
}
