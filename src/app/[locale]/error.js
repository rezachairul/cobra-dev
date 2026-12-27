"use client";

import { useTranslations } from "next-intl";
import { buttonPrimary } from "@/components/ui/styles";

export default function ErrorPage({ reset }) {
  const t = useTranslations("error");

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <button type="button" onClick={reset} className={buttonPrimary}>{t("retry")}</button>
    </main>
  );
}
