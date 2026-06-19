/** @type {import('next').NextConfig} */
const agentApi = process.env.AGENT_API_URL || "http://localhost:8000";

const nextConfig = {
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
