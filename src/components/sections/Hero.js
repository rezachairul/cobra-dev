import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { buttonPrimary, buttonSecondary, card } from "@/components/ui/styles";
import { currentlyBuilding } from "@/content/playground";
import { site } from "@/content/site";
import Reveal from "@/features/reveal/Reveal";

const showTodo = process.env.NODE_ENV !== "production";

export default function Hero() {
  const t = useTranslations("hero");
  const todo = useTranslations("building");
  const locale = useLocale();
  // bahasa halaman kalau ada, kalau tidak bahasa lain yang tersedia
  const cvLang = site.cv[locale] ? locale : Object.keys(site.cv).find((l) => site.cv[l]);
  const building = currentlyBuilding?.[locale] || (showTodo ? todo("todo") : null);

  return (
    <section id="top" className="relative isolate flex min-h-svh flex-col items-center justify-center gap-5 overflow-hidden px-4 pb-10 pt-24 text-center">
      <div aria-hidden="true" className="terrain-lines absolute inset-0 -z-10 bg-accent opacity-15" />

      <h1 className="text-[clamp(2.25rem,1.5rem+3.5vw,4rem)] font-bold leading-none tracking-tight">
        {t("name")}
        <span className="mt-2 block text-[clamp(1.125rem,0.9rem+1vw,1.75rem)] leading-tight text-accent">{t("role")}</span>
      </h1>

      <Reveal className="relative aspect-[3/4] w-[min(78vw,20rem,36svh)] min-w-52 overflow-hidden rounded-t-full rounded-b-3xl border border-border bg-surface lg:w-[min(24rem,42svh)]">
        <Image src="/images/reza.jpg" alt={t("photoAlt")} fill priority sizes="(min-width: 1024px) 384px, 78vw" className="object-cover" />
      </Reveal>

      <p className="max-w-xl text-lg text-muted">{t("tagline")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <a href="#projects" className={buttonPrimary}>{t("projects")}</a>
        {cvLang && (
          <a href={site.cv[cvLang]} hrefLang={cvLang} download className={buttonSecondary}>
            {cvLang === locale ? t("cv") : t("cvIn", { language: t(`language.${cvLang}`) })}
          </a>
        )}
      </div>

      {building && (
        <aside aria-label={t("building")} className={`${card} w-full max-w-xs p-4 text-left xl:absolute xl:bottom-8 xl:right-8 xl:w-64`}>
          <p className="font-mono text-sm text-accent">{t("building")}</p>
          <p className="mt-1">{building}</p>
        </aside>
      )}
    </section>
  );
}
