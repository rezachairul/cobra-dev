import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "id"],
  defaultLocale: "en",
  // hreflang sudah diatur di metadata; header Link bawaan memberi x-default berbeda
  alternateLinks: false,
});
