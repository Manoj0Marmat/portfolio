import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { getAllPlaylists } from "@/lib/db/admin";
import { getContact, getSettings } from "@/lib/db/queries";
import { saveContact, saveSettings } from "./actions";

export const dynamic = "force-dynamic";

const VARIANTS = [
  ["v_ascii", "ASCII"],
  ["v_terminal", "Terminal"],
  ["v_webgl", "WebGL liquid"],
  ["v_particle", "Particle"],
] as const;

export default async function AdminSettings() {
  const [s, c, playlists] = await Promise.all([
    getSettings(),
    getContact(),
    getAllPlaylists(),
  ]);

  return (
    <div className="max-w-2xl space-y-14">
      <section>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Settings</h1>
        <form action={saveSettings} className="flex flex-col gap-5">
          <Field label="Site title">
            <input name="siteTitle" defaultValue={s.siteTitle} className={inputCls} />
          </Field>
          <Field label="Tagline">
            <input name="tagline" defaultValue={s.tagline ?? ""} className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Accent color" hint="#hex">
              <input name="accentColor" defaultValue={s.accentColor} className={inputCls} />
            </Field>
            <Field label="GitHub username">
              <input name="githubUsername" defaultValue={s.githubUsername ?? ""} className={inputCls} />
            </Field>
          </div>
          <Field label="SEO description">
            <textarea name="seoDescription" rows={2} defaultValue={s.seoDescription ?? ""} className={inputCls} />
          </Field>
          <Field label="Social links" hint='JSON: [{"platform","url"}]'>
            <textarea
              name="socialLinks"
              rows={4}
              defaultValue={JSON.stringify(s.socialLinks, null, 2)}
              className={`${inputCls} font-mono text-sm`}
            />
          </Field>

          <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted">Hero</h2>
          <ImageUploader name="heroPhotoUrl" label="Hero photo" defaultValue={s.heroPhotoUrl} aspect={4 / 5} />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Hero mode">
              <select name="heroMode" defaultValue={s.heroMode} className={inputCls}>
                <option value="random">random</option>
                <option value="pinned">pinned</option>
              </select>
            </Field>
            <Field label="Pinned variant">
              <select name="heroPinnedVariant" defaultValue={s.heroPinnedVariant ?? ""} className={inputCls}>
                <option value="">—</option>
                <option value="ascii">ascii</option>
                <option value="terminal">terminal</option>
                <option value="webgl">webgl</option>
                <option value="particle">particle</option>
              </select>
            </Field>
          </div>
          <div className="flex flex-wrap gap-4">
            {VARIANTS.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name={key}
                  defaultChecked={
                    s.heroVariantsEnabled[
                      key.replace("v_", "") as keyof typeof s.heroVariantsEnabled
                    ]
                  }
                />
                {label}
              </label>
            ))}
          </div>

          <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted">Ambient music</h2>
          <div className="flex flex-wrap items-end gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="enterGateEnabled" defaultChecked={s.enterGateEnabled} />
              Enter-gate on entry
            </label>
            <Field label="Ambient volume" hint="0–100">
              <input type="number" name="ambientVolume" min={0} max={100} defaultValue={s.ambientVolume} className={inputCls} />
            </Field>
          </div>
          <Field label="Ambient playlist" hint="plays low on entry">
            <select
              name="ambientPlaylistId"
              defaultValue={s.ambientPlaylistId ?? ""}
              className={inputCls}
            >
              <option value="">— (first available)</option>
              {playlists.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.category})
                </option>
              ))}
            </select>
          </Field>

          <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted">Formal (/cv)</h2>
          <Field label="Formal headline">
            <input name="formalHeadline" defaultValue={s.formalHeadline ?? ""} className={inputCls} />
          </Field>
          <Field label="Formal summary">
            <textarea name="formalSummary" rows={3} defaultValue={s.formalSummary ?? ""} className={inputCls} />
          </Field>
          <Field label="Résumé PDF URL">
            <input name="resumePdfUrl" defaultValue={s.resumePdfUrl ?? ""} className={inputCls} />
          </Field>
          <Field label="Metrics" hint='JSON: [{"label","value"}]'>
            <textarea
              name="metrics"
              rows={5}
              defaultValue={JSON.stringify(s.metrics, null, 2)}
              className={`${inputCls} font-mono text-sm`}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="showMusicInFormal" defaultChecked={s.showMusicInFormal} />
            Show music in formal view
          </label>

          <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-muted">Flourishes</h2>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="f_palette" defaultChecked={s.flourishes.commandPalette} />
              Command palette
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="f_github" defaultChecked={s.flourishes.githubFeed} />
              GitHub feed
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="f_easter" defaultChecked={s.flourishes.easterEggs} />
              Easter eggs
            </label>
          </div>

          <SubmitButton>Save settings</SubmitButton>
        </form>
      </section>

      <section className="border-t border-white/8 pt-10">
        <h2 className="mb-6 text-xl font-semibold tracking-tight">Contact</h2>
        <form action={saveContact} className="flex flex-col gap-5">
          <Field label="Email">
            <input name="email" type="email" defaultValue={c.email ?? ""} className={inputCls} />
          </Field>
          <Field label="Location">
            <input name="location" defaultValue={c.location ?? ""} className={inputCls} />
          </Field>
          <Field label="Availability">
            <input name="availability" defaultValue={c.availability ?? ""} className={inputCls} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="showForm" defaultChecked={c.showForm} />
            Show contact form
          </label>
          <SubmitButton>Save contact</SubmitButton>
        </form>
      </section>
    </div>
  );
}
