import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import { card } from "@/components/ui/styles";

export default function About() {
  const t = useTranslations("about");

  return (
    <Section id="about" title={t("title")}>
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="max-w-[70ch] space-y-4 leading-relaxed">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
        </div>
        {/* TODO: klaim lama pengalaman belum ditampilkan sampai dikonfirmasi */}
        <dl className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {["focus", "status"].map((key) => (
            <div key={key} className={`${card} p-4`}>
              <dt className="font-mono text-sm text-muted">{t(key)}</dt>
              <dd className="mt-1 font-semibold text-accent">{t(`${key}Value`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
