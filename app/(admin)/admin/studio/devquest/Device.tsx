import { useEffect, useState } from "react";
import { eventSchema, record, type Quest } from "./engine";
type Install = Event & { prompt: () => Promise<void> };
function queue() {
  try {
    return eventSchema
      .array()
      .max(500)
      .parse(JSON.parse(localStorage.getItem("dq-outbox") ?? "[]"));
  } catch {
    return [];
  }
}
function reminder(time: string) {
  const d = new Date(),
    [h, m] = time.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  if (+d < Date.now()) d.setDate(d.getDate() + 1);
  const day =
    d.getFullYear() +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0");
  const ical = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DevQuest//Practice//EN",
    "BEGIN:VEVENT",
    "UID:devquest-daily-" + time.replace(":", "") + "@devquest.local",
    "DTSTAMP:" +
      new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
      "Z",
    "DTSTART:" + day + "T" + time.replace(":", "") + "00",
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:DevQuest daily practice",
    "URL:" + location.origin + "/admin/studio/devquest",
    "BEGIN:VALARM",
    "TRIGGER:PT0S",
    "ACTION:DISPLAY",
    "DESCRIPTION:Five minutes of DevQuest",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ical], { type: "text/calendar" }));
  a.download = "DevQuest-daily.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function Device({
  q,
  save,
  status,
}: {
  q: Quest;
  save: (q: Quest) => void;
  status: string;
}) {
  const [install, set] = useState<Install>(),
    [pending, list] = useState(queue);
  const [ready, message] = useState("Preparing offline deck…"),
    [time, clock] = useState("19:00");
  const [standalone, installed] = useState(
    () => matchMedia("(display-mode: standalone)").matches,
  );
  useEffect(() => {
    function prompt(e: Event) {
      e.preventDefault();
      set(e as Install);
    }
    function done() {
      installed(true);
      set(undefined);
    }
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", done);
    async function register() {
      try {
        if (!("serviceWorker" in navigator)) throw Error();
        await navigator.serviceWorker.register("/devquest-runtime/sw.js", {
          scope: "/admin/studio/devquest",
        });
        await navigator.serviceWorker.ready;
        message("Offline practice ready");
      } catch {
        message("Online only · offline setup unavailable in this browser");
      }
    }
    void register();
    return () => {
      window.removeEventListener("beforeinstallprompt", prompt);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  useEffect(() => {
    if (status !== "Saved on server" || !pending.length) return;
    const left = queue().filter((x) => !q.imported.includes(x.token));
    if (left.length < pending.length) {
      try {
        localStorage.setItem("dq-outbox", JSON.stringify(left));
        const id = requestAnimationFrame(() => list(left));
        return () => cancelAnimationFrame(id);
      } catch {}
    }
  }, [status, pending, q.imported]);
  function sync() {
    const fresh = pending.filter((e) => !q.imported.includes(e.token));
    const merged = fresh.reduce(record, q);
    save({
      ...merged,
      imported: [...q.imported, ...fresh.map((e) => e.token)].slice(-500),
    });
  }
  return (
    <div>
      {pending.length > 0 && (
        <button onClick={sync}>Sync {pending.length} offline answers</button>
      )}
      <details>
        <summary>
          {standalone ? "App settings" : "Install app & reminders"} · {ready}
        </summary>
        {install && (
          <button
            onClick={async () => {
              await install.prompt();
              set(undefined);
            }}
          >
            Install DevQuest
          </button>
        )}
        {!standalone && (
          <p>
            Android · Open this page in Chrome, tap ⋮ and choose Install app or
            Add to Home screen. On iPhone use Safari → Share → Add to Home
            Screen → Open as Web App.
          </p>
        )}
        <p>
          The downloaded practice deck contains generic questions only. Offline
          scores stay on this device until you reconnect, sign in and choose
          Sync. Keep this device private.
        </p>
        <label>
          Daily goal
          <select
            value={q.goal}
            onChange={(e) => save({ ...q, goal: +e.target.value })}
          >
            {[5, 10, 15, 20, 30, 50].map((n) => (
              <option key={n} value={n}>
                {n} answers
              </option>
            ))}
          </select>
        </label>
        <label>
          Local reminder time
          <input
            type="time"
            value={time}
            onChange={(e) => clock(e.target.value)}
          />
        </label>
        <button disabled={!time} onClick={() => reminder(time)}>
          Download daily calendar reminder
        </button>
        <p>Import the file in your calendar and allow its alerts.</p>
      </details>
    </div>
  );
}
