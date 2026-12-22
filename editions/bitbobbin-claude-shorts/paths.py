from pathlib import Path
import json
root = Path(__file__).resolve().parent
print(json.dumps({'SHORTS_ROOT': str(root / 'upstream')}, indent=2))
