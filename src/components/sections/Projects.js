import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { FiExternalLink, FiGithub } from "react-icons/fi";
import Section from "@/components/ui/Section";
import { buttonSecondary, card } from "@/components/ui/styles";
import { projects } from "@/content/projects";

// Baris detail yang kosong hanya tampil (sebagai TODO) saat development.
const showTodo = process.env.NODE_ENV !== "production";

export default function Projects() {
  const t = useTranslations("projects");
  const locale = useLocale();

  const links = (project, name) => (
    <div className="flex flex-wrap gap-3 empty:hidden">
      {project.siteUrl && (
        <a href={project.siteUrl} target="_blank" rel="noopener noreferrer" className={buttonSecondary} aria-label={t("demoLabel", { name })}>
          <FiExternalLink aria-hidden="true" /> {t("demo")}
        </a>
      )}
      {project.githubUrl && (
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={buttonSecondary} aria-label={t("repoLabel", { name })}>
          <FiGithub aria-hidden="true" /> {t("repo")}
        </a>
      )}
    </div>
  );

  return (
    <Section id="projects" title={t("title")}>
      <div className="grid gap-6 md:grid-cols-2">
        {projects.filter((p) => p.featured).map((project) => {
          const name = t(`items.${project.slug}.title`);
          return (
            <article key={project.slug} className={`${card} flex flex-col overflow-hidden`}>
              <div className="relative aspect-video">
                <Image
                  src={`/images/projects/${project.image}`}
                  alt={t("imageAlt", { name })}
                  fill
                  sizes="(min-width: 1200px) 588px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="flex grow flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">{name}</h3>
                  <span className="font-mono text-sm text-accent">{project.year}</span>
                </div>
                <p>{t(`items.${project.slug}.excerpt`)}</p>
                <dl className="space-y-1 empty:hidden">
                  {["problem", "role", "result"].map((field) => {
                    const value = project.details?.[locale]?.[field];
                    if (!value && !showTodo) return null;
                    return (
                      <div key={field}>
                        <dt className="inline font-semibold">{t(field)}: </dt>
                        <dd className="inline text-muted">{value || t("todo")}</dd>
                      </div>
                    );
                  })}
                </dl>
                <ul className="flex flex-wrap gap-2 font-mono text-sm text-muted">
                  {project.stack.map((s) => (
                    <li key={s} className="rounded-full border border-border px-3 py-1">{s}</li>
                  ))}
                </ul>
                {links(project, name)}
              </div>
            </article>
          );
        })}
      </div>

      <h3 className="mb-4 mt-12 text-xl font-semibold">{t("more")}</h3>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {projects.filter((p) => !p.featured).map((project) => {
          const name = t(`items.${project.slug}.title`);
          return (
            <li key={project.slug} className={`${card} flex flex-col gap-2 p-4`}>
              <span className="font-mono text-sm text-accent">{project.year}</span>
              <h4 className="font-semibold">{name}</h4>
              <p className="text-muted">{t(`items.${project.slug}.excerpt`)}</p>
              <p className="font-mono text-sm text-muted">{project.stack.join(" · ")}</p>
              {links(project, name)}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
