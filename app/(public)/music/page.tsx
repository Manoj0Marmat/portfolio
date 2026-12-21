import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getTracks } from "@/lib/db/queries";
import { ListeningRoom } from "./ListeningRoom";

export const metadata = { title: "Music", description: "My listening picks and track collection." };
export const revalidate = 60;

export default async function MusicPage() {
  return (
    <>
      <PageHeader eyebrow="Music" title="Music library" />
      <Container className="pb-12">
        <ListeningRoom tracks={await getTracks()} />
      </Container>
    </>
  );
}
