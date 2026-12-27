import { useLocale, useTranslations } from "next-intl";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { site } from "@/content/site";

export default function Hero() {
  const t = useTranslations("hero");
  const locale = useLocale();

  return (
    <section id="top" className="flex min-h-svh flex-col items-center justify-center px-4 py-24 text-center">
      <h1 className="text-[clamp(2.25rem,1.4rem+4vw,4.5rem)] font-bold leading-tight tracking-tight">
        {t("name")}
        <span className="block text-[0.55em] text-accent">{t("role")}</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{t("tagline")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a href="#projects" className={buttonPrimary}>{t("projects")}</a>
        <a href={site.cv[locale]} download className={buttonSecondary}>{t("cv")}</a>
      </div>
    </section>
  );
}
