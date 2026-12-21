import Image from "next/image";
import Link from "next/link";
import { GenerativeCover } from "@/components/media/GenerativeCover";
import type { Project } from "@/lib/db/schema";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      data-reveal
      data-cursor
      className="group block overflow-hidden rounded-xl border border-white/8 bg-white/[0.02] transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-white/20 hover:shadow-xl hover:shadow-black/40"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {project.coverUrl ? (
          <Image
            src={project.coverUrl}
            alt={project.title}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <GenerativeCover
            seed={project.slug}
            label={project.title}
            className="h-full w-full transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {project.featured ? (
          <span className="absolute right-3 top-3 rounded-full bg-accent/90 px-2 py-0.5 text-[0.65rem] font-medium text-white">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 p-5">
        <h3 className="relative w-fit text-lg font-semibold tracking-tight after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 group-hover:text-accent group-hover:after:w-full">
          {project.title}
        </h3>
        {project.summary ? (
          <p className="line-clamp-2 text-sm leading-6 text-muted">{project.summary}</p>
        ) : null}
        {project.techStack.length > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {project.techStack.slice(0, 5).map((t) => (
              <li
                key={t}
                className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[0.65rem] text-muted"
              >
                {t}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
