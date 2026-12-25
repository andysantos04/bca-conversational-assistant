"""Copy the response templates from data/intents.yaml into the mobile app.

Run after editing the YAML:  python scripts/build_intents.py   (needs pyyaml)
"""
import json
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
spec = yaml.safe_load((ROOT / "data/intents.yaml").read_text(encoding="utf-8"))
out = {
    e["id"]: {"api": e["api"], "template": e["response_template"]}
    for e in spec["intents"] + spec["safety_routes"]
}
(ROOT / "mobile/src/data/intents.json").write_text(
    json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"Wrote {len(out)} entries")
