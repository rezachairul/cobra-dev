import { useTranslations } from "next-intl";
import Section from "@/components/ui/Section";
import { card } from "@/components/ui/styles";
import { skillGroups } from "@/content/skills";

export default function Skills() {
  const t = useTranslations("skills");

  return (
    <Section id="skills" title={t("title")}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <div key={group.key} className={`${card} p-5`}>
            <h3 className="mb-3 font-mono font-semibold text-accent">{t(`groups.${group.key}`)}</h3>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
