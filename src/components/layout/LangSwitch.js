"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { iconButton } from "@/components/ui/styles";

export default function LangSwitch({ label }) {
  const other = useLocale() === "en" ? "id" : "en";
  const pathname = usePathname();

  // Sengaja <a> biasa: muat ulang penuh menjaga class tema di <html>.
  return (
    <a
      href={`/${other}${pathname === "/" ? "" : pathname}`}
      hrefLang={other}
      aria-label={label}
      className={`${iconButton} border border-border text-sm font-semibold uppercase`}
    >
      {other}
    </a>
  );
}
