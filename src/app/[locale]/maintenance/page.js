import { use } from "react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { site } from "@/content/site";

export const metadata = { robots: { index: false } };

export default function MaintenancePage({ params }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("maintenance");

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-[clamp(2rem,1.4rem+3vw,3.5rem)] font-bold text-accent">{t("title")}</h1>
      <p className="max-w-xl text-muted">{t("text")}</p>
      <p>
        {t("urgent")}
        <br />
        <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center text-accent underline">
          {site.email}
        </a>
      </p>
    </main>
  );
}
