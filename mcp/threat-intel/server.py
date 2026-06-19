"""Standalone MCP server — Threat intelligence read-only tools."""

import json
import os
import sys

import httpx


def lookup_ip_reputation(ip: str) -> dict:
    api_key = os.environ.get("ABUSEIPDB_API_KEY", "")
    if not api_key:
        return {"ip": ip, "abuse_score": 0, "note": "No API key configured"}
    resp = httpx.get(
        "https://api.abuseipdb.com/api/v2/check",
        params={"ipAddress": ip, "maxAgeInDays": 90},
        headers={"Key": api_key, "Accept": "application/json"},
        timeout=10,
    )
    if resp.status_code == 200:
        data = resp.json().get("data", {})
        return {"ip": ip, "abuse_score": data.get("abuseConfidenceScore", 0)}
    return {"ip": ip, "error": resp.status_code}


def lookup_file_hash(file_hash: str) -> dict:
    api_key = os.environ.get("VIRUSTOTAL_API_KEY", "")
    if not api_key:
        return {"hash": file_hash, "detection_stats": {"malicious": 0}}
    resp = httpx.get(
        f"https://www.virustotal.com/api/v3/files/{file_hash}",
        headers={"x-apikey": api_key},
        timeout=10,
    )
    if resp.status_code == 200:
        stats = resp.json().get("data", {}).get("attributes", {}).get("last_analysis_stats", {})
        return {"hash": file_hash, "detection_stats": stats}
    return {"hash": file_hash, "error": resp.status_code}


if __name__ == "__main__":
    try:
        from mcp.server.fastmcp import FastMCP
        mcp = FastMCP("threat-intel")

        @mcp.tool()
        def lookup_ip_reputation_tool(ip: str) -> dict:
            """Look up IP reputation via AbuseIPDB."""
            return lookup_ip_reputation(ip)

        @mcp.tool()
        def lookup_file_hash_tool(hash: str) -> dict:
            """Look up file hash reputation via VirusTotal."""
            return lookup_file_hash(hash)

        mcp.run()
    except ImportError:
        print(json.dumps({"tools": ["lookup_ip_reputation", "lookup_file_hash"]}))
