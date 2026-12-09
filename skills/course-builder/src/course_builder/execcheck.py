from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import dataclass
from typing import Optional

from .resources import read_text

LIVE_LANGS = {"js", "javascript"}
_NONDETERMINISTIC = re.compile(r"Math\.random|\bDate\b|performance\.now")


@dataclass(frozen=True)
class Finding:
    severity: str
    message: str


@dataclass(frozen=True)
class _Job:
    owner: str
    role: str
    src: str
    calls: tuple
    expect: object


def _norm(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.strip().splitlines())


def _jobs(owner: str, blocks: list[tuple[str, str]]) -> list[_Job]:
    jobs: list[_Job] = []
    for i, (kind, raw) in enumerate(blocks):
        if kind in LIVE_LANGS:
            nxt = blocks[i + 1] if i + 1 < len(blocks) else ("", "")
            if nxt[0] == "output" and not _NONDETERMINISTIC.search(raw):
                jobs.append(_Job(owner, "snippet", raw, (), _norm(nxt[1])))
        elif kind == "challenge":
            try:
                spec = json.loads(raw)
            except ValueError:
                continue
            if not isinstance(spec, dict) or str(spec.get("lang", "")).lower() not in LIVE_LANGS:
                continue
            tests = [t for t in spec.get("tests") or [] if isinstance(t, dict) and "call" in t and "expect" in t]
            if not tests or not isinstance(spec.get("solution"), str):
                continue
            calls = tuple(str(t["call"]) for t in tests)
            expect = tuple(json.dumps(t["expect"], separators=(",", ":"), ensure_ascii=False) for t in tests)
            jobs.append(_Job(owner, "solution", spec["solution"], calls, expect))
            if isinstance(spec.get("starter"), str) and spec["starter"].strip():
                jobs.append(_Job(owner, "starter", spec["starter"], calls, expect))
    return jobs


def _execute(jobs: list[_Job]) -> Optional[list[dict]]:
    node = shutil.which("node")
    if not node:
        return None
    payload = json.dumps([{"src": j.src, "calls": list(j.calls)} for j in jobs])
    try:
        proc = subprocess.run([node, "-e", read_text("data/run_checks.js")], input=payload,
                              capture_output=True, text=True, timeout=30 + 8 * len(jobs))
        return json.loads(proc.stdout)
    except (subprocess.SubprocessError, ValueError, OSError):
        return None


def _passed(job: _Job, result: dict) -> list[bool]:
    res = result.get("res") or []
    return [k < len(res) and res[k].get("v") == want for k, want in enumerate(job.expect)]


def _judge(job: _Job, result: dict) -> list[Finding]:
    if job.role == "snippet":
        got = _norm(result.get("out", ""))
        if got == job.expect or (result.get("threw") and got and got in job.expect):
            return []
        return [Finding("error", "```output block does not match what the code prints: "
                        f"output says {job.expect!r}, the code prints {got!r}.")]
    passed = _passed(job, result)
    if job.role == "starter":
        if all(passed):
            return [Finding("warn", "challenge starter already passes every test; leave the work to the learner.")]
        return []
    res = result.get("res") or []
    findings = []
    for k, ok in enumerate(passed):
        if ok:
            continue
        got = res[k] if k < len(res) else {"e": result.get("out") or "did not run"}
        shown = got["e"] if "e" in got else got.get("v")
        findings.append(Finding("error", f"challenge solution fails its own test `{job.calls[k]}`: "
                                f"expected {job.expect[k]}, got {shown}."))
    return findings


def check_course(lessons: list[tuple[str, list[tuple[str, str]]]]) -> Optional[dict[str, list[Finding]]]:
    jobs = [j for owner, blocks in lessons for j in _jobs(owner, blocks)]
    if not jobs:
        return {}
    results = _execute(jobs)
    if results is None or len(results) != len(jobs):
        return None
    found: dict[str, list[Finding]] = {}
    for job, result in zip(jobs, results):
        found.setdefault(job.owner, []).extend(_judge(job, result))
    return found
