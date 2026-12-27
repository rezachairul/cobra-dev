import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import { card } from "@/components/ui/styles";
import { timeline } from "@/content/experience";

export default function Experience() {
  const t = useTranslations("experience");

  return (
    <Section id="experience" title={t("title")}>
      <ol className="ml-2 max-w-3xl space-y-6 border-l-2 border-accent/40 pl-6">
        {timeline.map((key) => (
          <li key={key} className="relative">
            <span aria-hidden="true" className="absolute -left-[31px] top-6 size-3 rounded-full bg-accent" />
            <div className={`${card} p-5`}>
              <h3 className="mb-1 font-semibold">{t(`items.${key}.title`)}</h3>
              <p className="text-muted">{t(`items.${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
