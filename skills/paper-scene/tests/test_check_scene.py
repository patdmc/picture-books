"""Tests for check_scene.py and new_scene.py: each check fails on what it exists to catch."""
from __future__ import annotations

import json
import os
import time
from pathlib import Path

import pytest

import check_scene
import new_scene

PNG = bytes.fromhex("89504e470d0a1a0a")  # enough to be a file; the checks do not decode it


def book(tmp_path: Path) -> Path:
    root = tmp_path / "books" / "b"
    (root / "pages").mkdir(parents=True)
    (root / "cut.js").write_text("([\n  'cover',\n])\n")
    return tmp_path


def make_scene(repo: Path, layers=None, cap="A city at dusk.", done=True) -> Path:
    art = repo / "books" / "b" / "art" / "s"
    art.mkdir(parents=True, exist_ok=True)
    (art / "mockup.png").write_bytes(PNG)
    spec = {"mockup": "mockup.png", "page": {"cap": cap, "hint": "Look."},
            "layers": layers if layers is not None else [{"id": "far", "z": 1.2}, {"id": "near", "z": 2.4, "ground": True}]}
    (art / "layers.json").write_text(json.dumps(spec))
    if done:
        time.sleep(0.01)
        root = repo / "books" / "b"
        (root / "data").mkdir(exist_ok=True)
        (root / "data" / "s.js").write_text("const S_SHEETS=[];")
        (root / "pages" / "s").mkdir(exist_ok=True)
        (root / "cut.js").write_text("([\n  'cover',\n  's',\n])\n")
        (art / "depth.png").write_bytes(PNG)
        (art / "bands.json").write_text(json.dumps({"sky": 0.4, "layers": {"far": 0.3, "near": 0.3}}))
        time.sleep(0.01)
        (root / "renders" / "s-layers").mkdir(parents=True, exist_ok=True)
        (root / "renders" / "s-layers" / "render.json").write_text("{}")
    return art


def status(found, name):
    return next(f.status for f in found if f.check == name)


def test_a_finished_scene_passes(tmp_path):
    repo = book(tmp_path); make_scene(repo)
    found = check_scene.check(repo, "b", "s")
    assert all(f.status == "pass" for f in found), found
    assert check_scene.main([str(repo), "b", "s", "--strict"]) == 0


def test_no_layer_list_is_an_error(tmp_path):
    repo = book(tmp_path)
    assert status(check_scene.check(repo, "b", "s"), "spec") == "error"


def test_layer_list_that_does_not_parse(tmp_path):
    repo = book(tmp_path); art = make_scene(repo)
    (art / "layers.json").write_text("{not json")
    assert status(check_scene.check(repo, "b", "s"), "spec") == "error"


def test_depths_must_rise_far_to_near(tmp_path):
    repo = book(tmp_path); make_scene(repo, layers=[{"id": "a", "z": 2.0}, {"id": "b", "z": 1.5}])
    f = check_scene.check(repo, "b", "s")
    assert status(f, "spec") == "error" and "rise" in f[0].message


def test_depth_inside_the_sky_is_refused(tmp_path):
    repo = book(tmp_path); make_scene(repo, layers=[{"id": "a", "z": 0.5}])
    assert "below" in check_scene.check(repo, "b", "s")[0].message


def test_ids_repeat_or_collide_with_the_sky(tmp_path):
    repo = book(tmp_path); make_scene(repo, layers=[{"id": "a", "z": 1.2}, {"id": "a", "z": 1.5}])
    assert "repeat" in check_scene.check(repo, "b", "s")[0].message
    make_scene(repo, layers=[{"id": "wheel", "z": 1.2}])
    assert "taken by the day sky" in check_scene.check(repo, "b", "s")[0].message


def test_unknown_field_and_bad_values(tmp_path):
    repo = book(tmp_path); make_scene(repo, layers=[{"id": "a", "z": 1.2, "torn": 3, "colour": "red"}])
    msg = check_scene.check(repo, "b", "s")[0].message
    assert "above" in msg and "unknown field 'colour'" in msg


def test_a_boolean_is_not_a_number(tmp_path):
    repo = book(tmp_path); make_scene(repo, layers=[{"id": "a", "z": True}])
    assert "should be a number" in check_scene.check(repo, "b", "s")[0].message


def test_placeholder_caption_fails(tmp_path):
    repo = book(tmp_path); make_scene(repo, cap="TODO")
    assert "placeholder" in check_scene.check(repo, "b", "s")[0].message


def test_missing_mockup(tmp_path):
    repo = book(tmp_path); art = make_scene(repo)
    (art / "mockup.png").unlink()
    assert status(check_scene.check(repo, "b", "s"), "mockup") == "error"


def test_data_missing_or_stale(tmp_path):
    repo = book(tmp_path); make_scene(repo, done=False)
    assert status(check_scene.check(repo, "b", "s"), "data") == "error"
    art = make_scene(repo)
    time.sleep(0.01); (art / "layers.json").write_text((art / "layers.json").read_text())   # edited after layers-from
    assert "older" in next(f.message for f in check_scene.check(repo, "b", "s") if f.check == "data")


def test_page_must_be_in_the_cut(tmp_path):
    repo = book(tmp_path); make_scene(repo)
    (repo / "books" / "b" / "cut.js").write_text("([\n  'cover',\n])\n")
    assert status(check_scene.check(repo, "b", "s"), "page") == "error"


def test_depth_skips_when_every_layer_is_redrawn(tmp_path):
    repo = book(tmp_path); make_scene(repo, layers=[{"id": "a", "z": 1.2, "split": "model"}])
    assert status(check_scene.check(repo, "b", "s"), "depth") == "skip"


def test_an_unbaked_scene_warns_and_strict_fails(tmp_path):
    repo = book(tmp_path); make_scene(repo)
    (repo / "books" / "b" / "renders" / "s-layers" / "render.json").unlink()
    assert status(check_scene.check(repo, "b", "s"), "bake") == "warn"
    assert check_scene.main([str(repo), "b", "s"]) == 0
    assert check_scene.main([str(repo), "b", "s", "--strict"]) == 1


def test_bad_invocation_is_2(tmp_path):
    assert check_scene.main([str(tmp_path), "nobook", "s"]) == 2
    assert check_scene.main([]) == 2


def test_scaffold_fails_its_own_check(tmp_path):
    repo = book(tmp_path); mock = tmp_path / "m.png"; mock.write_bytes(PNG)
    assert new_scene.main([str(repo), "b", "s", "--mockup", str(mock), "--layer", "far:1.2", "--layer", "near:2.4:ground:torn=0.5"]) == 0
    spec = json.loads((repo / "books" / "b" / "art" / "s" / "layers.json").read_text())
    assert spec["layers"][1] == {"id": "near", "z": 2.4, "ground": True, "torn": 0.5}
    f = check_scene.check(repo, "b", "s")
    assert status(f, "spec") == "error" and "placeholder" in f[0].message
    assert new_scene.main([str(repo), "b", "s", "--mockup", str(mock), "--layer", "far:1.2"]) == 1   # exists, no --force


def test_scaffold_rejects_bad_layers(tmp_path):
    repo = book(tmp_path); mock = tmp_path / "m.png"; mock.write_bytes(PNG)
    assert new_scene.main([str(repo), "b", "s", "--mockup", str(mock), "--layer", "Far:1.2"]) == 2
    assert new_scene.main([str(repo), "b", "s", "--mockup", str(mock), "--layer", "far"]) == 2
    assert new_scene.main([str(repo), "b", "s", "--mockup", str(tmp_path / "none.png"), "--layer", "far:1.2"]) == 2


def test_band_report_warns_on_an_empty_layer_and_a_huge_sky(tmp_path):
    repo = book(tmp_path); art = make_scene(repo)
    (art / "bands.json").write_text(json.dumps({"sky": 0.4, "layers": {"far": 0.3, "near": 0.3}}))
    assert status(check_scene.check(repo, "b", "s"), "bands") == "pass"
    (art / "bands.json").write_text(json.dumps({"sky": 0.8, "layers": {"far": 0.005, "near": 0.19}}))
    msg = next(f.message for f in check_scene.check(repo, "b", "s") if f.check == "bands")
    assert "far holds 0%" in msg and "sky is 80%" in msg
    assert check_scene.main([str(repo), "b", "s", "--strict"]) == 1


def test_band_report_missing_or_broken(tmp_path):
    repo = book(tmp_path); art = make_scene(repo)
    (art / "bands.json").unlink()
    assert status(check_scene.check(repo, "b", "s"), "bands") == "skip"
    (art / "bands.json").write_text("{nope")
    assert status(check_scene.check(repo, "b", "s"), "bands") == "warn"


def test_scaffold_takes_the_caption_and_passes_its_spec_check(tmp_path):
    repo = book(tmp_path); mock = tmp_path / "m.png"; mock.write_bytes(PNG)
    assert new_scene.main([str(repo), "b", "s", "--mockup", str(mock), "--layer", "far:1.2:torn=0.5:ground",
                           "--cap", "A river at dusk.", "--hint", "Look.", "--about", "made by hand", "--seed", "3"]) == 0
    spec = json.loads((repo / "books" / "b" / "art" / "s" / "layers.json").read_text())
    assert spec["seed"] == 3 and spec["about"] == "made by hand" and spec["layers"][0] == {"id": "far", "z": 1.2, "torn": 0.5, "ground": True}
    assert status(check_scene.check(repo, "b", "s"), "spec") == "pass"


def test_a_missing_sky_warns(tmp_path):
    repo = book(tmp_path); art = make_scene(repo)
    (art / "bands.json").write_text(json.dumps({"sky": 0.0, "layers": {"far": 0.5, "near": 0.5}}))
    assert "mask failed" in next(f.message for f in check_scene.check(repo, "b", "s") if f.check == "bands")


def test_pieces_need_their_picture_and_a_place(tmp_path):
    repo = book(tmp_path); art = make_scene(repo, layers=[{"id": "land", "z": 1.2},
        {"id": "bison", "z": 2.0, "split": "piece", "file": "bison.png", "at": [100, 300, 80], "walk": {"from": -100, "to": 900}}])
    assert "piece picture 'bison.png' is not in" in check_scene.check(repo, "b", "s")[0].message
    (art / "bison.png").write_bytes(PNG)
    assert status(check_scene.check(repo, "b", "s"), "spec") == "pass"
    make_scene(repo, layers=[{"id": "land", "z": 1.2}, {"id": "bison", "z": 2.0, "split": "piece", "file": "bison.png", "at": [100, 300]}])
    assert "needs at:" in check_scene.check(repo, "b", "s")[0].message
