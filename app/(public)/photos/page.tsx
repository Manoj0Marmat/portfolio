import type { Metadata } from "next";
import { PhotoJournal } from "@/components/site/PhotoJournal";
import { PageHeader } from "@/components/ui/PageHeader";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Photography",
  description: "Photography — through the lens.",
};

export default async function PhotosPage() {
  return (
    <>
      <PageHeader
        eyebrow="Photography"
        title="Photo journal"
        description="Photographs, reels and short films."
      />
      <PhotoJournal />
    </>
  );
}
