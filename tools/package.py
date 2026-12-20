"""Create a clean manual install archive and self-contained dashboard preview."""

import hashlib
import json
from zipfile import ZIP_DEFLATED, ZipFile

from demo import ROOT, WWW, build


def package():
    preview = build()
    version = json.loads((WWW.parent / "manifest.json").read_text())["version"]
    dest = preview.parent / f"ha-fire-watch-za-{version}.zip"
    with ZipFile(dest, "w", compression=ZIP_DEFLATED) as z:
        for path in sorted(WWW.parent.rglob("*")):
            if path.is_file() and "__pycache__" not in path.parts and path.suffix != ".pyc":
                z.write(path, path.relative_to(ROOT))
        for path in sorted((ROOT / "docs").iterdir()):
            if path.suffix in (".png", ".md"):
                z.write(path, path.relative_to(ROOT))
        for path in sorted((ROOT / "blueprints").rglob("*.yaml")):
            z.write(path, path.relative_to(ROOT))
        for name in ["LICENSE", "README.md", "CHANGELOG.md", ".github/workflows/validate.yml"]:
            z.write(ROOT / name, name)
    with ZipFile(dest) as z:
        assert z.testzip() is None
        assert {"CHANGELOG.md", "docs/MANUAL.md", "docs/REFERENCE.md"}.issubset(z.namelist())
        assert "custom_components/ha_fire_watch_za/manifest.json" in z.namelist()
    audio = []
    for name in ("FireWatchZA.wav", "FireWatchZA-Android.wav"):
        target = dest.parent / name
        target.write_bytes((WWW / name).read_bytes())
        audio.append(target)
    (dest.parent / "SHA256SUMS.txt").write_text(
        "".join(
            hashlib.sha256(p.read_bytes()).hexdigest() + "  " + p.name + "\n"
            for p in (dest, preview, *audio)
        )
    )
    print(dest)


if __name__ == "__main__":
    package()
