#!/usr/bin/env python3
"""Check a picture-book scene made from a mockup, step by step.

Each check says whether that step of the procedure is done and current:
  spec      layers.json parses and keeps to schema.json; ids unique; z rises far to near; caption written
  mockup    the mockup the spec names is on disk
  data      data/<scene>.js exists and is newer than layers.json and the mockup (else: run layers-from)
  page      pages/<scene>/ exists and is in cut.js
  depth     the depth map layers-from made is on disk (skip when no layer splits by depth)
  bands     what each depth band holds (bands.json from layers-from): warns on a near-empty layer, or a sky so large
            that land was probably lost into it (skip when there is no report)
  bake      renders/<scene>-layers/render.json exists and is newer than the data (warn; --strict fails it)

Usage:
    check_scene.py <repo> <book> <scene> [--json] [--strict]

Exit codes: 0 pass (warnings may remain), 1 findings, 2 bad invocation.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, asdict
from pathlib import Path

SCHEMA = json.loads((Path(__file__).resolve().parent / "schema.json").read_text())
TYPES = {"string": str, "boolean": bool, "integer": int, "number": (int, float), "array": list, "object": dict}


@dataclass
class Finding:
    check: str
    status: str      # pass, error, warn, skip
    message: str


def check_fields(obj: dict, rules: dict, where: str) -> list[str]:
    """Problems with obj against one block of the schema."""
    out = []
    if not isinstance(obj, dict):
        return [f"{where} is not an object"]
    for key, rule in rules.items():
        if rule.get("required") and key not in obj:
            out.append(f"{where}: {key} is missing")
    for key, value in obj.items():
        rule = rules.get(key)
        if rule is None:
            out.append(f"{where}: unknown field {key!r}")
            continue
        want = TYPES[rule["type"]]
        if isinstance(value, bool) and rule["type"] in ("integer", "number"):
            out.append(f"{where}: {key} should be a {rule['type']}")
            continue
        if not isinstance(value, want):
            out.append(f"{where}: {key} should be a {rule['type']}")
            continue
        if "values" in rule and value not in rule["values"]:
            out.append(f"{where}: {key} is {value!r}, not one of {rule['values']}")
        if "min" in rule and value < rule["min"]:
            out.append(f"{where}: {key} {value} is below {rule['min']}")
        if "max" in rule and value > rule["max"]:
            out.append(f"{where}: {key} {value} is above {rule['max']}")
        if "pattern" in rule and not re.match(rule["pattern"], value):
            out.append(f"{where}: {key} {value!r} does not match {rule['pattern']}")
    return out


def check(repo: Path, book: str, scene: str) -> list[Finding]:
    root = repo / "books" / book
    art = root / "art" / scene
    spec_file = art / "layers.json"
    found: list[Finding] = []
    try:
        spec = json.loads(spec_file.read_text())
    except FileNotFoundError:
        return [Finding("spec", "error", f"no {spec_file} (scaffold it with new_scene.py)")]
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        return [Finding("spec", "error", f"{spec_file} does not parse: {e}")]

    problems = check_fields(spec, SCHEMA["top"], "layers.json")
    problems += check_fields(spec.get("page", {}), SCHEMA["page"], "page")
    layers = spec.get("layers") if isinstance(spec.get("layers"), list) else []
    if not layers:
        problems.append("layers.json: no layers")
    ids, zs = [], []
    for i, layer in enumerate(layers):
        problems += check_fields(layer, SCHEMA["layer"], f"layer {i + 1}")
        if isinstance(layer, dict):
            ids.append(layer.get("id"))
            zs.append(layer.get("z"))
            if layer.get("split") == "piece":   # a ready-made cut-out: its picture, and where it stands
                if not (art / str(layer.get("file", ""))).is_file():
                    problems.append(f"layer {i + 1}: piece picture {layer.get('file')!r} is not in art/{scene}/")
                at = layer.get("at")
                if not (isinstance(at, list) and len(at) == 3 and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in at)):
                    problems.append(f"layer {i + 1}: a piece needs at: [centre x, feet y, width] in stage units")
            if layer.get("id") in SCHEMA["reserved_ids"]:
                problems.append(f"layer {i + 1}: id {layer['id']!r} is taken by the day sky")
    if len(set(ids)) != len(ids):
        problems.append("layers.json: layer ids repeat")
    nums = [z for z in zs if isinstance(z, (int, float)) and not isinstance(z, bool)]
    if len(nums) == len(zs) and any(b <= a for a, b in zip(nums, nums[1:])):
        problems.append("layers.json: z must rise from far to near, in list order")
    if spec.get("page", {}).get("cap") == SCHEMA["placeholder"]:
        problems.append("page.cap is still the placeholder: write the caption")
    found.append(Finding("spec", "error" if problems else "pass", "; ".join(problems) or f"{len(layers)} layers, far to near"))

    mockup = art / str(spec.get("mockup", ""))
    found.append(Finding("mockup", "pass" if mockup.is_file() else "error", str(mockup) if mockup.is_file() else f"no mockup at {mockup}"))

    data = root / "data" / f"{scene}.js"
    newest_input = max(p.stat().st_mtime for p in [spec_file, mockup] if p.is_file())
    if not data.is_file():
        found.append(Finding("data", "error", f"no {data}: run `picture-book layers-from {book} {scene}`"))
    elif data.stat().st_mtime < newest_input:
        found.append(Finding("data", "error", f"{data} is older than layers.json or the mockup: run `picture-book layers-from {book} {scene}` again"))
    else:
        found.append(Finding("data", "pass", str(data)))

    page = root / "pages" / scene
    cut = root / "cut.js"
    in_cut = cut.is_file() and f"'{scene}'" in cut.read_text()
    if page.is_dir() and in_cut:
        found.append(Finding("page", "pass", f"pages/{scene}, in cut.js"))
    else:
        found.append(Finding("page", "error", f"pages/{scene} {'exists' if page.is_dir() else 'is missing'}, {'in' if in_cut else 'not in'} cut.js (layers-from makes both)"))

    by_depth = [l for l in layers if isinstance(l, dict) and l.get("split", spec.get("split", "depth")) == "depth"]   # pieces and model layers are not depth bands
    if not by_depth:
        found.append(Finding("depth", "skip", "no layer splits by depth"))
    else:
        depth = art / "depth.png"
        found.append(Finding("depth", "pass" if depth.is_file() else "error", str(depth) if depth.is_file() else f"no {depth}: layers-from makes it"))

    bands = art / "bands.json"
    if not by_depth or not bands.is_file():
        found.append(Finding("bands", "skip", "no band report (layers-from writes bands.json for depth layers)"))
    else:
        try:
            rep = json.loads(bands.read_text())
            limits, notes = SCHEMA["bands"], []
            for lid, share in rep.get("layers", {}).items():
                if share < limits["min_layer"]:
                    notes.append(f"{lid} holds {share:.0%} of the frame: the depth model put almost nothing there (fewer layers, or split: model with a what)")
            if spec.get("sky", True) and rep.get("sky", 0) < limits["min_sky"]:
                notes.append(f"the sky is {rep.get('sky', 0):.0%} of the frame: the sky mask failed (delete sky.png and run layers-from again)")
            if rep.get("sky", 0) > limits["max_sky"]:
                notes.append(f"the sky is {rep['sky']:.0%} of the frame: compare sky.png with the mockup, land may have been painted over")
            found.append(Finding("bands", "warn" if notes else "pass", "; ".join(notes) or f"sky {rep.get('sky', 0):.0%}, " + ", ".join(f"{k} {v:.0%}" for k, v in rep.get("layers", {}).items())))
        except (json.JSONDecodeError, UnicodeDecodeError, TypeError, AttributeError) as e:
            found.append(Finding("bands", "warn", f"{bands} does not parse: {e}"))

    bake = root / "renders" / f"{scene}-layers" / "render.json"
    if not bake.is_file():
        found.append(Finding("bake", "warn", f"not baked: run `picture-book render {book} {scene} --layers`"))
    elif data.is_file() and bake.stat().st_mtime < data.stat().st_mtime:
        found.append(Finding("bake", "warn", f"the bake is older than the data: run `picture-book render {book} {scene} --layers` again"))
    else:
        found.append(Finding("bake", "pass", str(bake)))
    return found


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("repo", type=Path)
    ap.add_argument("book")
    ap.add_argument("scene")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--strict", action="store_true")
    try:
        args = ap.parse_args(argv)
    except SystemExit:
        return 2
    if not (args.repo / "books" / args.book).is_dir():
        print(f"error: no book at {args.repo / 'books' / args.book}", file=sys.stderr)
        return 2
    found = check(args.repo, args.book, args.scene)
    if args.json:
        print(json.dumps([asdict(f) for f in found], indent=2))
    else:
        for f in found:
            print(f"{f.status:5}  {f.check:7} {f.message}")
    bad = {"error", "warn"} if args.strict else {"error"}
    return 1 if any(f.status in bad for f in found) else 0


if __name__ == "__main__":
    sys.exit(main())
