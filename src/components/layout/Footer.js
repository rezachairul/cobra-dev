import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="border-t border-border px-4 py-8 text-center text-sm text-muted">
      © {new Date().getFullYear()} COBRADEV — {t("tagline")}
    </footer>
  );
}
