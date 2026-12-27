import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  async redirects() {
    // URL lama sebelum ada rute per bahasa
    return [{ source: "/home", destination: "/", permanent: true }];
  },
};

export default withNextIntl(nextConfig);
