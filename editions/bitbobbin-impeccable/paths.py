from pathlib import Path
import json
root = Path(__file__).resolve().parent
print(json.dumps({'CLAUDE_SKILL_DIR': str(root / 'upstream/plugin/skills/impeccable')}, indent=2))
