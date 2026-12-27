import { useTranslations } from "next-intl";
import { FiGithub, FiInstagram, FiLinkedin, FiMail } from "react-icons/fi";
import Section from "@/components/ui/Section";
import { buttonPrimary, buttonSecondary } from "@/components/ui/styles";
import { site } from "@/content/site";

const socials = [
  { label: "GitHub", href: site.github, Icon: FiGithub },
  { label: "LinkedIn", href: site.linkedin, Icon: FiLinkedin },
  { label: "Instagram", href: site.instagram, Icon: FiInstagram },
];

export default function Contact() {
  const t = useTranslations("contact");

  return (
    <Section id="contact" title={t("title")}>
      <p className="text-[clamp(1.5rem,1rem+2.5vw,2.5rem)] font-bold leading-tight">{t("heading")}</p>
      <p className="mt-4 max-w-xl text-muted">{t("text")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`mailto:${site.email}`} className={buttonPrimary}>
          <FiMail aria-hidden="true" /> {t("email")}
        </a>
        {socials.map(({ label, href, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
            <Icon aria-hidden="true" /> {label}
          </a>
        ))}
      </div>
      <p className="mt-4 break-all font-mono text-sm text-muted">{site.email}</p>
    </Section>
  );
}
