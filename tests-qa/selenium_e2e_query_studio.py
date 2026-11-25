"""Backward-compatible entry point for the safe public-demo Selenium suite.

The previous script depended on hardcoded account/database details and a live
external database. Use the deterministic built-in demo instead.
"""

from pathlib import Path
import runpy


if __name__ == "__main__":
    runpy.run_path(str(Path(__file__).with_name("selenium_demo_e2e.py")), run_name="__main__")
