CREATE DATABASE IF NOT EXISTS saassoc;

CREATE TABLE IF NOT EXISTS saassoc.ocsf_events (
    event_id UUID DEFAULT generateUUIDv4(),
    tenant_id UUID,
    class_uid UInt32,
    category_uid UInt32,
    activity_id UInt32,
    severity_id UInt8,
    time DateTime64(3) DEFAULT now64(3),
    message String,
    raw_json String,
    src_ip Nullable(String),
    dst_ip Nullable(String),
    user_name Nullable(String),
    file_hash Nullable(String),
    alert_rule Nullable(String),
    ingested_at DateTime64(3) DEFAULT now64(3)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(time)
ORDER BY (tenant_id, time, event_id);

CREATE TABLE IF NOT EXISTS saassoc.agent_audit_trail (
    audit_id UUID DEFAULT generateUUIDv4(),
    tenant_id UUID,
    investigation_id UUID,
    agent_id String,
    step Int32,
    action String,
    tool_called Nullable(String),
    reasoning String,
    prompt_hash Nullable(String),
    input_summary String DEFAULT '',
    output_summary String DEFAULT '',
    timestamp DateTime64(3) DEFAULT now64(3)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, investigation_id, step);

CREATE TABLE IF NOT EXISTS saassoc.llm_usage (
    usage_id UUID DEFAULT generateUUIDv4(),
    tenant_id UUID,
    investigation_id UUID,
    model String,
    input_tokens UInt32,
    output_tokens UInt32,
    cost_usd Float64 DEFAULT 0,
    timestamp DateTime64(3) DEFAULT now64(3)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, timestamp);

CREATE TABLE IF NOT EXISTS saassoc.mcp_audit_log (
    log_id UUID DEFAULT generateUUIDv4(),
    tenant_id UUID,
    investigation_id UUID,
    server_name String,
    tool_name String,
    input_params String,
    output_summary String,
    duration_ms UInt32,
    success UInt8,
    timestamp DateTime64(3) DEFAULT now64(3)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, timestamp);
