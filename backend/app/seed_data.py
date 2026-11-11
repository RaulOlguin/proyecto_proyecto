import json
import os
from typing import Dict, Any

SEED_FILE = os.path.join(os.path.dirname(__file__), "seed_data.json")

def get_initial_seed_data() -> Dict[str, Any]:
    if os.path.exists(SEED_FILE):
        with open(SEED_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

