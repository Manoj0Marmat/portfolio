// Reflected .NET signatures for member cards (server-only: pulls in the JSON).
import api from "./api/dotnet.json";
import type { Member, Topic } from "./types";

type Reflected = { kind: string; name: string; sig: string; static: boolean; obsolete: boolean };
const types = api.types as Record<string, { display: string; members: Reflected[] }>;
const byShortName = Object.fromEntries(
  Object.entries(types).map(([full, t]) => [full.split(".").pop()!.replace(/`\d+$/, ""), t]),
);

export const RUNTIME = api.runtime;

/** Every overload a member card covers, exactly as .NET declares it. */
export function signaturesFor(topic: Topic, m: Member): { sig: string; obsolete: boolean }[] {
  if (m.signature) return [{ sig: m.signature, obsolete: false }];
  if (m.from) {
    const [typeName, name] = m.from.split(".");
    return (byShortName[typeName]?.members ?? [])
      .filter((x) => x.name === name)
      .map((x) => ({ sig: x.sig, obsolete: x.obsolete }));
  }
  if (!topic.apiType) return [];
  const names = m.api ?? [m.name];
  return (types[topic.apiType]?.members ?? [])
    .filter((x) => names.includes(x.name))
    .map((x) => ({ sig: x.sig, obsolete: x.obsolete }));
}
