import { AuditExplorer } from "./AuditExplorer";
import { PageHeader } from "@/components/layout/PageHeader";

export default function AuditPage({
  searchParams,
}: {
  searchParams: { job?: string };
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit explorer"
        description="White-box trail — every agent step, tool call, and reasoning chain."
      />
      <AuditExplorer initialJobId={searchParams.job} />
    </div>
  );
}
