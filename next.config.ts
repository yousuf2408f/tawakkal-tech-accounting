import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native Node packages used by Prisma/auth must not be bundled for serverless.
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "bcryptjs"],
};

export default nextConfig;
