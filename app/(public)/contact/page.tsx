import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getContact } from "@/lib/db/queries";
import { ContactForm } from "./ContactForm";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch.",
};

export default async function ContactPage() {
  const contact = await getContact();

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk"
        description={contact.availability ?? undefined}
      />
      <Container className="grid gap-10 pb-8 lg:grid-cols-[1fr_1.4fr]">
        <aside className="space-y-4 text-sm">
          {contact.email ? (
            <p>
              <span className="block text-muted">Email</span>
              <a href={`mailto:${contact.email}`} className="hover:text-accent">
                {contact.email}
              </a>
            </p>
          ) : null}
          {contact.location ? (
            <p>
              <span className="block text-muted">Location</span>
              {contact.location}
            </p>
          ) : null}
        </aside>

        {contact.showForm ? (
          <ContactForm />
        ) : (
          <p className="text-muted">The contact form is currently closed.</p>
        )}
      </Container>
    </>
  );
}
