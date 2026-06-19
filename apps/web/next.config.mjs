/** @type {import('next').NextConfig} */
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const agentApi = process.env.AGENT_API_URL || "http://localhost:8000";

const nextConfig = {
  output: "standalone",
  // Monorepo: trace deps from repo root (Docker build context /app)
  outputFileTracingRoot: path.join(__dirname, "../.."),
  async rewrites() {
    return [
      {
        source: "/api/agent/:path*",
        destination: `${agentApi}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
