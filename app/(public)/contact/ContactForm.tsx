"use client";

import { useActionState } from "react";
import { submitContact, type ContactState } from "./actions";

const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-base outline-none transition-colors focus:border-accent";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(
    submitContact,
    null,
  );

  if (state?.ok) {
    return (
      <div className="rounded-lg border border-accent/30 bg-accent/5 p-6 text-sm">
        Thanks — your message is in. I&apos;ll get back to you.
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      {/* honeypot — hidden from humans */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-muted">Name</span>
          <input name="name" required autoComplete="name" className={inputCls} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-muted">Email</span>
          <input
            name="email"
            type="email"
            required
            inputMode="email"
            autoComplete="email"
            className={inputCls}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-muted">Message</span>
        <textarea name="message" required rows={5} className={`${inputCls} resize-y`} />
      </label>

      {state?.error ? <p className="text-sm text-red-400">{state.error}</p> : null}

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
