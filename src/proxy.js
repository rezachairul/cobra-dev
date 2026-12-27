import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // semua path kecuali aset statis dan internal Next
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
