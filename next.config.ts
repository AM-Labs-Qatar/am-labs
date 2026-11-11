import type { NextConfig } from "next";

const config: NextConfig = {
  // pathFor and the canonical URLs already end in a slash. The server keeps that shape.
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
    agentUpgrade: "security",
  },
};

export default config;
