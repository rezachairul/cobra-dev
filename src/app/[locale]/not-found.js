import Link from "next/link";
import { useTranslations } from "next-intl";
import { buttonPrimary } from "@/components/ui/styles";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-bold">404 · {t("title")}</h1>
      <Link href="/" className={buttonPrimary}>{t("back")}</Link>
    </main>
  );
}
