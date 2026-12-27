import { useLocale, useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import { card } from "@/components/ui/styles";
import { playground } from "@/content/playground";

export default function Playground() {
  const t = useTranslations("playground");
  const locale = useLocale();

  if (!playground.length && process.env.NODE_ENV === "production") return null;

  return (
    <Section id="playground" title={t("title")}>
      {playground.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {playground.map((item) => (
            <li key={item.url} className={`${card} p-5`}>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-accent underline">
                {item.title[locale]}
              </a>
              <p className="text-muted">{item.text[locale]}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${card} border-dashed p-5 text-muted`}>{t("todo")}</p>
      )}
    </Section>
  );
}
