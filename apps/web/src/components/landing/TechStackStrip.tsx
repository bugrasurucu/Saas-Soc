"use client";

const stack = [
  { name: "Next.js", role: "MSSP control plane" },
  { name: "FastAPI", role: "Agent API" },
  { name: "LangGraph", role: "Orchestration" },
  { name: "ClickHouse", role: "Telemetry + audit" },
  { name: "PostgreSQL", role: "Tenants + jobs" },
  { name: "Vector", role: "OCSF ingest" },
  { name: "MCP", role: "Tool gateway" },
  { name: "OCSF", role: "Vendor-neutral schema" },
];

export function TechStackStrip() {
  return (
    <section className="border-y border-gray-200 bg-white py-10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <p className="mb-6 text-center text-xs font-medium uppercase tracking-widest text-gray-400">
          Production-grade stack
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {stack.map((item) => (
            <div
              key={item.name}
              className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2"
            >
              <span className="text-sm font-semibold text-gray-900">{item.name}</span>
              <span className="text-[11px] text-gray-400">{item.role}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
