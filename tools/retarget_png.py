from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
for rel in ("app.js", "index.html"):
    path = root / rel
    text = path.read_text(encoding="utf-8")
    updated = re.sub(r'(images/jerseys/[^"\']+)\.jpg', r"\1.png", text)
    path.write_text(updated, encoding="utf-8")
    print(rel, "changed" if updated != text else "unchanged")
