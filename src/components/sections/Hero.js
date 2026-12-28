import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { currentlyBuilding } from "@/content/playground";
import { site } from "@/content/site";
import Reveal from "@/features/reveal/Reveal";
import HeadRings from "@/features/rings/HeadRings";

const showTodo = process.env.NODE_ENV !== "production";

const { base } = site.hero;

export default function Hero() {
  const t = useTranslations("hero");
  const todo = useTranslations("building");
  const locale = useLocale();
  const building = currentlyBuilding?.[locale] || (showTodo ? todo("todo") : null);
  // bahasa halaman kalau ada, kalau tidak bahasa lain yang tersedia
  const cvLang = site.cv[locale] ? locale : Object.keys(site.cv).find((l) => site.cv[l]);

  return (
    <section id="top" className="relative isolate h-svh min-h-[36rem] overflow-hidden">
      <div aria-hidden="true" className="terrain-lines terrain-drift absolute -inset-[8%] -z-10 bg-accent opacity-15" />

      <h1 className="absolute left-4 top-20 z-30 font-display text-[clamp(4rem,1rem+12.5vw,6rem)] font-bold uppercase leading-[0.86] tracking-tight sm:left-8 lg:top-28 lg:text-[clamp(5rem,9vw,11rem)]">
        {t("name").split(" ").map((word) => (
          <span key={word} className="block">{word} </span>
        ))}
      </h1>

      <div className="absolute left-4 top-[calc(5rem+clamp(4rem,1rem+12.5vw,6rem)*1.85)] z-30 max-w-[19rem] sm:left-8 lg:left-auto lg:right-8 lg:top-28 lg:text-right">
        <p className="font-label text-sm font-medium uppercase tracking-widest text-accent">{t("role")}</p>
        <p className="mt-2 text-sm text-muted sm:text-base lg:mt-3 lg:text-xl">{t("tagline")}</p>
      </div>

      <div
        className="absolute bottom-0 left-1/2 z-10 h-[min(68svh,calc((100svh-20.5rem)*1.09))] -translate-x-1/2 sm:h-[68svh] lg:h-[92svh]"
        style={{ aspectRatio: `${base.width} / ${base.height}` }}
      >
        <HeadRings>
          <Reveal className="relative size-full">
            <Image src={base.src} alt={t("photoAlt")} fill preload fetchPriority="high" sizes="(min-width: 1024px) 40vw, 90vw" className="object-contain object-bottom" />
          </Reveal>
        </HeadRings>
      </div>

      <div className="absolute inset-x-4 bottom-6 z-30 flex flex-wrap items-end justify-between gap-3 sm:inset-x-8 lg:bottom-8">
        {building && (
          <aside aria-label={t("building")} className="w-full max-w-64 rounded-2xl border border-border bg-surface/90 p-4 backdrop-blur-md">
            <p className="font-label text-xs uppercase tracking-widest text-accent">{t("building")}</p>
            <p className="mt-1">{building}</p>
          </aside>
        )}
        <div className="ml-auto flex flex-wrap justify-end gap-3">
          {cvLang && (
            <a href={site.cv[cvLang]} hrefLang={cvLang} download className={`${buttonSecondary} bg-bg/80 backdrop-blur-md`}>
              {cvLang === locale ? t("cv") : t("cvIn", { language: t(`language.${cvLang}`) })}
            </a>
          )}
          <a href="#projects" className={`${buttonPrimary} min-h-12`}>{t("projects")}</a>
        </div>
      </div>
    </section>
  );
}
