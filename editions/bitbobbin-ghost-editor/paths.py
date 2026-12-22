from pathlib import Path
import json
root = Path(__file__).resolve().parent
print(json.dumps({'S': str(root / 'upstream')}, indent=2))
