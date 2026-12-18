"use server";

import { createMessage } from "@/lib/db/queries";

export type ContactState = { ok: boolean; error?: string } | null;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: bots fill hidden fields. Silently accept, don't store.
  if (formData.get("website")) return { ok: true };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const body = String(formData.get("message") ?? "").trim();

  if (!name || !email || !body) {
    return { ok: false, error: "Please fill in every field." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "That email doesn't look right." };
  }
  if (body.length > 5000) {
    return { ok: false, error: "Message is a bit long — trim it down." };
  }

  const saved = await createMessage({ name, email, body });
  if (!saved) {
    return { ok: false, error: "Couldn't send right now — try again later." };
  }
  return { ok: true };
}
