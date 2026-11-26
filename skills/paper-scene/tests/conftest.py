"""Make the sibling scripts/ directory importable as plain modules.

These are standalone tool scripts, not an installed package, so tests
import them by adding scripts/ to sys.path rather than via a normal
package import.
"""
from __future__ import annotations

import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent.parent / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))
