#!/usr/bin/env python3
"""Scaffold a picture-book scene's layer list from a chosen mockup.

Copies the mockup into books/<book>/art/<scene>/ and writes layers.json with one layer per --layer, far to near,
and a page caption left as the placeholder. The scaffold fails check_scene.py until the caption is written, so a
scaffold is never mistaken for a scene.

Usage:
    new_scene.py <repo> <book> <scene> --mockup PNG --layer ID:Z[:ground][:torn=N] [...]
                 [--about TEXT] [--cap TEXT] [--hint TEXT] [--seed N] [--force] [--json]
    The options after ID:Z may come in either order. Without --cap the caption is the placeholder.

Exit codes: 0 written, 1 refused (exists without --force), 2 bad invocation.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

SCHEMA = json.loads((Path(__file__).resolve().parent / "schema.json").read_text())


def parse_layer(text: str) -> dict:
    """ID:Z[:ground][:torn=N] -> a layer entry."""
    parts = text.split(":")
    if len(parts) < 2:
        raise ValueError(f"layer {text!r}: expected ID:Z")
    layer: dict = {"id": parts[0], "z": float(parts[1])}
    for extra in parts[2:]:
        if extra == "ground":
            layer["ground"] = True
        elif extra.startswith("torn="):
            layer["torn"] = float(extra[5:])
        else:
            raise ValueError(f"layer {text!r}: unknown option {extra!r}")
    if not re.match(SCHEMA["layer"]["id"]["pattern"], layer["id"]):
        raise ValueError(f"layer id {layer['id']!r} must be lowercase words joined by dashes")
    return layer


def scaffold(repo: Path, book: str, scene: str, mockup: Path, layers: list[dict], force: bool = False,
             about: str | None = None, cap: str | None = None, hint: str | None = None, seed: int | None = None) -> Path:
    art = repo / "books" / book / "art" / scene
    target = art / "layers.json"
    if target.exists() and not force:
        raise FileExistsError(f"{target} exists (use --force to replace it)")
    art.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(mockup, art / "mockup.png")
    spec = {
        "about": about or f"{scene}: mockup copied from {mockup.name}. Say how it was made (model, prompt, seed) here.",
        "mockup": "mockup.png",
        "split": "depth",
        "sky": True,
        "page": {"cap": cap or SCHEMA["placeholder"], "hint": hint or "The clouds drift by."},
        "layers": layers,
    }
    if seed is not None:
        spec["seed"] = seed
    target.write_text(json.dumps(spec, indent=2) + "\n")
    return target


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("repo", type=Path)
    ap.add_argument("book")
    ap.add_argument("scene")
    ap.add_argument("--mockup", type=Path, required=True)
    ap.add_argument("--layer", action="append", required=True, help="ID:Z[:ground][:torn=N], far to near")
    ap.add_argument("--about")
    ap.add_argument("--cap")
    ap.add_argument("--hint")
    ap.add_argument("--seed", type=int)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--json", action="store_true")
    try:
        args = ap.parse_args(argv)
        layers = [parse_layer(t) for t in args.layer]
        if not args.mockup.is_file():
            raise ValueError(f"no mockup at {args.mockup}")
        if not (args.repo / "books" / args.book).is_dir():
            raise ValueError(f"no book at {args.repo / 'books' / args.book}")
    except SystemExit:
        return 2
    except ValueError as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    try:
        out = scaffold(args.repo, args.book, args.scene, args.mockup, layers, args.force, args.about, args.cap, args.hint, args.seed)
    except FileExistsError as e:
        print(f"refused: {e}", file=sys.stderr)
        return 1
    todo = "" if args.cap else " (write page.cap)"
    print(json.dumps({"written": str(out)}) if args.json else f"{out}{todo}; next: picture-book layers-from {args.book} {args.scene}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
