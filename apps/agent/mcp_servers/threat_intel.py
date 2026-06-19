from __future__ import annotations

"""Threat intelligence MCP handlers — VirusTotal and AbuseIPDB."""

import httpx

from app.config import settings


async def handle_tool(tool: str, params: dict) -> dict:
    if tool == "lookup_ip_reputation":
        ip = params.get("ip", "")
        if settings.abuseipdb_api_key:
            try:
                async with httpx.AsyncClient() as client:
                    resp = await client.get(
                        "https://api.abuseipdb.com/api/v2/check",
                        params={"ipAddress": ip, "maxAgeInDays": 90},
                        headers={"Key": settings.abuseipdb_api_key, "Accept": "application/json"},
                        timeout=10,
                    )
                    if resp.status_code == 200:
                        data = resp.json().get("data", {})
                        return {
                            "ip": ip,
                            "abuse_score": data.get("abuseConfidenceScore", 0),
                            "is_public": data.get("isPublic"),
                            "country": data.get("countryCode"),
                            "total_reports": data.get("totalReports", 0),
                        }
            except Exception:
                pass
        return {"ip": ip, "abuse_score": 0, "note": "No API key or lookup failed — benign default"}

    if tool == "lookup_file_hash":
        file_hash = params.get("hash", "")
        if settings.virustotal_api_key:
            try:
                async with httpx.AsyncClient() as client:
                    resp = await client.get(
                        f"https://www.virustotal.com/api/v3/files/{file_hash}",
                        headers={"x-apikey": settings.virustotal_api_key},
                        timeout=10,
                    )
                    if resp.status_code == 200:
                        stats = resp.json().get("data", {}).get("attributes", {}).get("last_analysis_stats", {})
                        return {"hash": file_hash, "detection_stats": stats}
            except Exception:
                pass
        return {"hash": file_hash, "detection_stats": {"malicious": 0, "harmless": 0}, "note": "No API key"}

    raise ValueError(f"Unknown threat-intel tool: {tool}")
