"""Vercel build step (backend/vercel.json; it runs after requirements.txt is installed). Vercel deploys only
backend/, so this copies content/ into backend/vercel_bundle/, where app/config.py
looks when ../content is absent. Keep backend/ free of a pyproject.toml: Vercel would install from it instead
of requirements.txt.

    python -m scripts.vercel_build
"""
import shutil
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
BUNDLE = BACKEND / "vercel_bundle"


def main() -> int:
    source = BACKEND.parent / "content"
    if not source.is_dir():
        print(f"content/ not found at {source}: in Vercel, keep 'Include files outside the root directory "
              "in the Build Step' turned on (Settings > Build and Deployment > Root Directory).", file=sys.stderr)
        return 1
    shutil.rmtree(BUNDLE, ignore_errors=True)
    shutil.copytree(source, BUNDLE / "content")
    print(f"copied {sum(1 for p in (BUNDLE / 'content').rglob('*') if p.is_file())} content files")

    # The embedding model (about 200 MB) is not bundled: with it the function is over Vercel's size limit.
    # The API downloads it into the temp folder on first use (app/kb/embeddings.py).
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
