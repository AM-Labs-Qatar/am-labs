import type { NextConfig } from "next";

const config: NextConfig = {
  // pathFor and the canonical URLs already end in a slash. The server keeps that shape.
  trailingSlash: true,
  poweredByHeader: false,
  // Phone testing on the LAN (and localhost aliases) for HMR / assets.
  allowedDevOrigins: ["127.0.0.1", "localhost", "192.168.1.199"],
  experimental: {
    globalNotFound: true,
    agentUpgrade: "security",
  },
};

export default config;
