"""Run every Chromium case across three runners, plus Firefox and WebKit review cases."""

import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


class Partition:
    def __init__(self, part):
        self.part = part

    def pytest_collection_modifyitems(self, items):
        items[:] = items[self.part - 1 :: 3]


if __name__ == "__main__":
    browser, number = sys.argv[1:]
    os.environ["FWZA_BROWSER"] = browser
    args = ["-q", "tests/test_browser.py"]
    plugins = []
    if browser == "chromium":
        assert 1 <= int(number) <= 3
        plugins.append(Partition(int(number)))
    else:
        args.extend(["-k", "review9"])
    raise SystemExit(pytest.main(args, plugins=plugins))
