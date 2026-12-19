import { Field, inputCls, SubmitButton } from "@/components/admin/form";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { getAbout } from "@/lib/db/queries";
import { saveAbout } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminAbout() {
  const about = await getAbout();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">About</h1>
      <form action={saveAbout} className="flex max-w-2xl flex-col gap-5">
        <Field label="Headline">
          <input name="headline" defaultValue={about.headline ?? ""} className={inputCls} />
        </Field>
        <Field label="Bio" hint="markdown">
          <textarea name="bioMd" rows={8} defaultValue={about.bioMd ?? ""} className={inputCls} />
        </Field>
        <ImageUploader name="avatarUrl" label="Avatar" defaultValue={about.avatarUrl} aspect={1} />
        <Field label="Résumé URL">
          <input name="resumeUrl" defaultValue={about.resumeUrl ?? ""} className={inputCls} />
        </Field>
        <Field label="Skills" hint='JSON: [{"name","category","level"}]'>
          <textarea
            name="skills"
            rows={6}
            defaultValue={JSON.stringify(about.skills, null, 2)}
            className={`${inputCls} font-mono text-sm`}
          />
        </Field>
        <Field label="Experience" hint='JSON: [{"company","role","start","end","summary"}]'>
          <textarea
            name="experience"
            rows={8}
            defaultValue={JSON.stringify(about.experience, null, 2)}
            className={`${inputCls} font-mono text-sm`}
          />
        </Field>
        <SubmitButton>Save about</SubmitButton>
      </form>
    </div>
  );
}
