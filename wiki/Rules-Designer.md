# Rules Designer

Bounded YAML rules — LLM öncesi karar (ADR-0008).

## UI

`/dashboard/rules` — monaco-style YAML editor (`RulesEditor.tsx`)

## API

| Method | Path | Açıklama |
|--------|------|----------|
| GET | `/api/v1/rules` | Liste |
| GET | `/api/v1/rules/yaml` | Ham YAML |
| PUT | `/api/v1/rules` | Güncelle |
| POST | `/api/v1/rules/validate` | Syntax check |
| POST | `/api/v1/rules/evaluate` | Test alert ile dry-run |

## Örnek kural

```yaml
- id: known_scanner_fp
  description: Ignore known scanner IPs
  match:
    field: src_ip
    operator: in
    values: ["203.0.113.50"]
  action:
    verdict: false_positive
    confidence: 0.95
```

## Üretim koruması

```bash
RULES_ADMIN_SECRET=...
```

`PUT /api/v1/rules` production'da secret header gerektirebilir.

## Pipeline'da kullanım

`bounded_rules` node sırası:

1. YAML kuralları yükle
2. Alert alanlarına göre eşleştir
3. İlk eşleşmede verdict + audit, pipeline kısa devre

Bkz. [[Investigation-Pipeline]], ADR-0005.

## Dosya konumu

Varsayılan: `apps/agent/rules/bounded_rules.yaml`

API ile güncellenen kurallar runtime'da geçerli olur.
