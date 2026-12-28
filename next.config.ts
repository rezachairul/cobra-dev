import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // jangan biarkan `next dev` menulis AGENTS.md ke proyek
  agentRules: false,
  experimental: { agentUpgrade: false },
  // `next dev` memblokir akses lewat IP jaringan lokal (mis. dari HP), dan
  // halaman jadi tidak interaktif. Hanya berpengaruh di development.
  allowedDevOrigins: ["192.168.*.*"],
  async redirects() {
    // URL lama sebelum ada rute per bahasa
    return [{ source: "/home", destination: "/", permanent: true }];
  },
};

export default withNextIntl(nextConfig);
