#!/usr/bin/env python3
"""Fail when the mutation score is below 80 percent."""

from __future__ import annotations

import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

THRESHOLD = 80.0


def main() -> int:
    mutmut = Path(sys.executable).with_name("mutmut")
    result = subprocess.run(
        [str(mutmut), "results", "--all", "true"],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        print(result.stderr, file=sys.stderr)
        return 1

    counts: Counter[str] = Counter()
    for line in result.stdout.splitlines():
        match = re.search(r":\s*(\w+)\s*$", line)
        if match:
            counts[match.group(1)] += 1

    killed = counts["killed"]
    survived = counts["survived"]
    timeout = counts["timeout"]
    suspicious = counts["suspicious"]
    denominator = killed + survived + timeout + suspicious
    if denominator == 0:
        print("mutmut: no results", file=sys.stderr)
        return 1

    score = killed / denominator * 100
    print(f"mutation score: {score:.1f}% ({killed}/{denominator})")
    if score < THRESHOLD:
        print(f"mutmut: score below {THRESHOLD:.0f}%", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
