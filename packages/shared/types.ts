/** Shared API types for Saas-Soc */

export type Verdict = "false_positive" | "true_positive" | "needs_review";

export interface OcsfEvent {
  event_id: string;
  tenant_id: string;
  class_uid: number;
  message: string;
  severity_id: number;
  src_ip?: string;
  dst_ip?: string;
  user_name?: string;
  file_hash?: string;
}

export interface InvestigationReport {
  investigation_id: string;
  tenant_id: string;
  alert_id: string;
  verdict: Verdict;
  reason: string;
  executive_summary: string;
  markdown: string;
  evidence: Array<{ step: number; source: string; detail: unknown }>;
  mitre_mapping: string[];
  bounded: boolean;
}
