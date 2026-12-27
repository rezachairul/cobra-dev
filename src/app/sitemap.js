import { site } from "@/content/site";
import { routing } from "@/i18n/routing";

export default function sitemap() {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `${site.url}/${l}`]));

  return routing.locales.map((locale) => ({
    url: `${site.url}/${locale}`,
    alternates: { languages },
  }));
}
