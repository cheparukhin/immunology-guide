#!/usr/bin/env -S uv run --quiet --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["modal>=1.7"]
# ///
"""Run one of the browser tools on Modal instead of on this machine.

  tools/cloud.py shot --figure ch05-thymus --states tools/states/ch05-thymus.json --out some/dir
  tools/cloud.py --ref a5513d5 shot --figure ch05-thymus --out some/dir      the site as of a commit
  tools/cloud.py --include explorations/x/page.html shot --page explorations/x/page.html
  tools/cloud.py batch jobs.txt                                              many runs in one call, a line each
  tools/cloud.py --cost                                                      what the runs have cost

A shot run with several viewports or themes, or many states, is split over containers and leaves one
report per part. The first word is the tool (shot, check, stepper-check, set-sheet, measure-figures, site-audit, profile-mount); the
rest are its own options; `batch` takes a file with one such command on each line and is the light way to
shoot many figures. The last commit is sent once and the files that differ from it with each call, the files the tool writes come back to the
same places (make-images' pictures to assets/img, measure-figures' sizes to assets/data), and the exit code is the tool's. Not here: --compare
(use --ref for the old side) and anything that writes pages.

Spending: every run is counted in tools/out/cloud-ledger.jsonl. Past SO_CLOUD_BUDGET dollars
(default 25), or once Modal bills more than SO_CLOUD_PAID dollars (default 0: only its free credit),
nothing runs and the exit code is 3; SO_CLOUD_LOCAL=1 runs the tool on this machine instead. So it does
when Modal cannot be reached; lib/browser.mjs lets two browsers run at a time here. At most
SO_CLOUD_CLIENTS (default 12) calls run at once here; the others wait their turn.

Set up once, and after a change here or in package.json: modal deploy tools/cloud.py
"""
import fcntl
import hashlib
import io
import json
import os
import pathlib
import random
import re
import shlex
import subprocess
import sys
import tarfile
import time
import warnings


def slot(name: str, n: int):
    """One of n places on this machine; waits for a free one. The system frees it when the process ends."""
    d = pathlib.Path(__file__).resolve().parent / "out" / "slots"
    d.mkdir(parents=True, exist_ok=True)
    while True:
        for i in range(n):
            f = open(d / f"{name}-{i}", "w")
            try:
                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
                return f
            except OSError:
                f.close()
        time.sleep(random.uniform(0.2, 0.6))


# many agents call this at once: those that wait do it here, before the heavy import
if __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] not in ("--cost", "-h", "--help"):
    PLACE = slot("client", int(os.environ.get("SO_CLOUD_CLIENTS", 12)))

warnings.filterwarnings("ignore", message="The Modal config file")
import modal  # noqa: E402

APP = "immunology-shots"
NODE = "22.22.0"
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
LEDGER = HERE / "out" / "cloud-ledger.jsonl"
IMAGES = ROOT / "assets" / "img"
CPU_HOUR, GIB_HOUR, IDLE = 0.0473, 0.0080, 20

app = modal.App(APP)
sites = modal.Dict.from_name("immunology-sites", create_if_missing=True)   # each version of the tree, sent once
image = modal.Image.debian_slim(python_version="3.12").apt_install("curl", "xz-utils", "fonts-dejavu-core", "fonts-noto-core")
if modal.is_local():
    image = (
        image.run_commands(f"curl -fsSL https://nodejs.org/dist/v{NODE}/node-v{NODE}-linux-x64.tar.xz | tar xJ -C /usr/local --strip-components=1")
        .add_local_file(HERE / "package.json", "/deps/package.json", copy=True)
        .add_local_file(HERE / "package-lock.json", "/deps/package-lock.json", copy=True)
        .run_commands("cd /deps && npm ci --no-audit --no-fund", "cd /deps && npx playwright install --with-deps chromium")
    )


@app.function(image=image, cpu=(1.0, 8.0), memory=(2048, 12288), timeout=900, scaledown_window=IDLE, max_containers=40)
def run(site: str, tool: str, argv: list[str], outs: list[str]) -> dict:
    import resource
    import shutil
    import tempfile

    t0, c0 = time.time(), resource.getrusage(resource.RUSAGE_CHILDREN)
    work = pathlib.Path(tempfile.mkdtemp())
    for part in site.split("+"):
        with tarfile.open(fileobj=io.BytesIO(sites[part])) as t:
            t.extractall(work, filter="data")
    if (work / ".gone").exists():
        for f in (work / ".gone").read_text().splitlines():
            (work / f).unlink(missing_ok=True)
    (work / "tools" / "node_modules").symlink_to("/deps/node_modules")
    before = {p: p.stat().st_mtime_ns for d in outs for p in (work / d).rglob("*") if p.is_file()}
    argv = [a.replace("@WORK@", str(work)) for a in argv]
    try:
        p = subprocess.run(["node", f"tools/{tool}.mjs", *argv], cwd=work, capture_output=True, text=True, timeout=840)
        code, out, err = p.returncode, p.stdout, p.stderr
    except subprocess.TimeoutExpired as e:
        code, out, err = 124, str(e.stdout or ""), f"{e.stderr or ''}\nstopped after 14 minutes"
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as t:
        for d in outs:
            for f in sorted((work / d).rglob("*")):
                if f.is_file() and before.get(f) != f.stat().st_mtime_ns:
                    t.add(f, arcname=str(f.relative_to(work)))
    shutil.rmtree(work, ignore_errors=True)
    c1 = resource.getrusage(resource.RUSAGE_CHILDREN)
    return {"code": code, "out": out.replace(str(work) + "/", ""), "err": err.replace(str(work) + "/", ""), "files": buf.getvalue(),
            "wall": time.time() - t0, "cpu": c1.ru_utime + c1.ru_stime - c0.ru_utime - c0.ru_stime}


def spent() -> float:
    if not LEDGER.exists():
        return 0.0
    return sum(json.loads(line)["cost"] for line in LEDGER.read_text().splitlines() if line.strip())


def billed() -> bool:
    """Whether Modal charges more this month than SO_CLOUD_PAID allows; asked at most every ten minutes."""
    mark = HERE / "out" / "cloud-billed.json"
    if not mark.exists() or time.time() - mark.stat().st_mtime > 600:
        cli = pathlib.Path.home() / ".local/bin/modal"
        r = subprocess.run([str(cli if cli.exists() else "modal"), "billing", "summary", "--json"], capture_output=True, text=True, timeout=60)
        cost = float(json.loads(r.stdout[r.stdout.index("{"):])["billed_cost"])
        mark.parent.mkdir(parents=True, exist_ok=True)
        mark.write_text(json.dumps({"billed": cost}))
    return json.loads(mark.read_text())["billed"] > max(0.005, float(os.environ.get("SO_CLOUD_PAID", 0)))


def git(*a: str) -> bytes:
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, check=True, env={**os.environ, "GIT_OPTIONAL_LOCKS": "0"}).stdout


def base(commit: str) -> str:
    """The key of a commit's pages, assets and tools, sent once per commit."""
    key = f"commit-{commit}"
    if key not in sites:
        top = [n for n in git("ls-tree", "--name-only", commit).decode().splitlines() if n in ("assets", "tools") or n.endswith((".html", ".xml"))]
        sites[key] = git("archive", "--format=tar.gz", "-3", commit, "--", *top)
    return key


def pack(ref: str | None, include: list[str], extra: dict[str, pathlib.Path]) -> tuple[str, bytes]:
    """The commit to start from, and what has to be laid over it: the files that differ, or with a ref the present tools."""
    commit = git("rev-parse", ref or "HEAD").decode().strip()
    skip = {"node_modules", "out", "__pycache__", ".DS_Store"}
    keep = lambda i: None if skip & set(pathlib.PurePath(i.name).parts) else i
    gone, buf = [], io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz", compresslevel=3) as t:
        if ref:
            t.add(HERE, arcname="tools", filter=keep)
        else:
            for e in git("status", "--porcelain", "-z", "--no-renames", "--untracked-files=all", "--", "assets", "tools", "sitemap.xml", ":(glob)*.html").decode().split("\0"):
                if not e:
                    continue
                if (ROOT / e[3:]).is_file():
                    t.add(ROOT / e[3:], arcname=e[3:], filter=keep)
                else:
                    gone.append(e[3:])
        for i in include:
            t.add(pathlib.Path(i).resolve(), arcname=str(pathlib.Path(i).resolve().relative_to(ROOT)), filter=keep)
        for name, f in extra.items():
            t.add(f, arcname=name)
        if gone:
            i = tarfile.TarInfo(".gone")
            i.size = len("\n".join(gone).encode())
            t.addfile(i, io.BytesIO("\n".join(gone).encode()))
    if not ref and git("rev-parse", "HEAD").decode().strip() != commit:
        raise OSError("a commit was made while the tree was read")
    return commit, buf.getvalue()


def settled(read):
    """read(), again while a file is saved in the middle of it: others edit the tree while it is packed."""
    for left in range(9, -1, -1):
        try:
            return read()
        except OSError:
            if not left:
                raise
            time.sleep(0.3)


def send(commit: str, over: bytes) -> str:
    with tarfile.open(fileobj=io.BytesIO(over)) as t:
        key = hashlib.sha256(repr([(m.name, hashlib.sha256(t.extractfile(m).read()).hexdigest()) for m in t if m.isfile()]).encode()).hexdigest()
    if key not in sites:
        sites[key] = over
    return f"{base(commit)}+{key}"


def parts(tool: str, argv: list[str]) -> list[list[str]]:
    """The runs a shot command is split into: one per viewport and theme, at most 12 states each."""
    if tool != "shot":
        return [argv]
    val = lambda o, d: argv[argv.index(o) + 1] if o in argv else d
    views = [w for v in val("--viewport", "desktop").split(",") for w in (["desktop", "tablet", "mobile"] if v.strip() == "all" else [v.strip()])]
    themes = [t.strip() for t in val("--theme", "light").split(",")]
    chunks = [None]
    if "--states" in argv:
        d = json.loads(pathlib.Path(val("--states", "")).read_text())
        names = [s["name"] for s in (d if isinstance(d, list) else d["states"])]
        if "--state" in argv:
            names = [n for n in names if n in [x.strip() for x in val("--state", "").split(",")]]
        if len(names) > 12:
            k = -(-len(names) // 12)
            chunks = [",".join(names[i::k]) for i in range(k)]
    rest = [a for i, a in enumerate(argv) if a not in ("--viewport", "--theme") and (not i or argv[i - 1] not in ("--viewport", "--theme"))]
    out = []
    for v in views:
        for t in themes:
            for c in chunks:
                r = list(rest)
                if c and "--state" in r:
                    r[r.index("--state") + 1] = c
                elif c:
                    r += ["--state", c]
                out.append([*r, "--viewport", v, "--theme", t])
    return out


def here(tool: str, argv: list[str], why: str) -> int:
    print(f"note: {why}; running on this machine", file=sys.stderr)
    return subprocess.run(["nice", "-n", "10", "node", str(HERE / f"{tool}.mjs"), *argv]).returncode   # other work here comes first


def main() -> int:
    args, ref, include = sys.argv[1:], None, []
    while args and args[0].startswith("-"):
        a = args.pop(0)
        if a == "--ref":
            ref = args.pop(0)
        elif a == "--include":
            include.append(args.pop(0))
            if not pathlib.Path(include[-1]).resolve().is_relative_to(ROOT) or not pathlib.Path(include[-1]).exists():
                print(f"--include takes a path inside the repository: {include[-1]}", file=sys.stderr)
                return 2
        elif a == "--cost":
            print(f"${spent():.2f} of ${float(os.environ.get('SO_CLOUD_BUDGET', 25)):.2f}")
            return 0
        else:
            print(__doc__)
            return 0 if a in ("-h", "--help") else 2
    if args[:1] == ["batch"] and len(args) == 2:
        jobs = [shlex.split(line) for line in pathlib.Path(args[1]).read_text().splitlines() if line.strip()]
    else:
        jobs = [args]
    if not jobs or not all(j and (HERE / f"{j[0]}.mjs").exists() for j in jobs):
        print(__doc__)
        return 2
    if any("--compare" in j or "--write" in j for j in jobs):
        print("--compare and --write do not run here: shoot the old side with --ref <commit>, write pages locally", file=sys.stderr)
        return 2

    # paths in the options: the output directory comes back to where it was asked for; a file the site does not hold is sent along
    outs, extra, runs = [], {}, []
    for n, (tool, *argv) in enumerate(jobs):
        outs.append({"tools/out": HERE / "out"})
        if tool == "make-images":
            outs[n]["assets/img"] = IMAGES
        if tool == "measure-figures":
            outs[n]["assets/data"] = ROOT / "assets" / "data"
        for part in parts(tool, argv):
            sent = list(part)
            for i, a in enumerate(part):
                prev, f = part[i - 1] if i else "", pathlib.Path(a)
                if prev == "--out":
                    outs[n]["ext/out"] = f.resolve()
                    sent[i] = "@WORK@/ext/out"
                elif prev == "--against":   # a folder of the repository, sent as it lies
                    include.append(a)
                elif prev in ("--from", "--states", "--map") and f.exists():
                    name = f"ext/{hashlib.sha256(str(f.resolve()).encode()).hexdigest()[:8]}/{f.name}"
                    extra[name] = f.resolve()
                    sent[i] = f"@WORK@/{name}"
            runs.append((n, tool, sent))

    why, done, broke = None, [], False
    try:
        if spent() >= float(os.environ.get("SO_CLOUD_BUDGET", 25)):
            why, broke = "the cloud budget is used up", True
        elif billed():
            why, broke = "Modal's free credit is used up", True
        else:
            with slot("pack", 2):
                key = send(*settled(lambda: pack(ref, include, extra)))
            for left in (2, 1, 0):   # a cloud hiccup is waited out: a local browser is the last resort
                try:
                    done = list(modal.Function.from_name(APP, "run").starmap([(key, tool, r, list(outs[n])) for n, tool, r in runs]))
                    break
                except Exception:  # noqa: BLE001
                    if not left:
                        raise
                    time.sleep(10)
    except Exception as e:  # noqa: BLE001 - whatever stops the cloud run, the tool still has to run
        why = f"Modal did not run it ({type(e).__name__}: {str(e)[:160]})"
    if why:
        if ref:
            print(f"{why}; --ref has no local fallback: node tools/shot.mjs --compare {ref}", file=sys.stderr)
            return 3
        if broke and not os.environ.get("SO_CLOUD_LOCAL"):
            print(f"{why}; nothing was run (SO_CLOUD_LOCAL=1 runs it on this machine)", file=sys.stderr)
            return 3
        return max(here(tool, argv, why) for tool, *argv in jobs)

    said = []
    for k, ((n, tool, _), r) in enumerate(zip(runs, done), 1):
        tag = f"-p{k}" if len(done) > 1 else ""   # reports of parts made in the same second share a name
        with tarfile.open(fileobj=io.BytesIO(r["files"])) as t:
            for m in t.getmembers():
                base_ = next(b for b in sorted(outs[n], key=len, reverse=True) if m.name.startswith(b + "/"))
                dest = outs[n][base_] / re.sub(r"(-\d{8}-\d{6}-\d+)(\.\w+)$", rf"\1{tag}\2", m.name[len(base_) + 1:])
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(t.extractfile(m).read())
        text = re.sub(r"(-\d{8}-\d{6}-\d+)(\.\w+)\b", rf"\1{tag}\2", r["out"])
        for b, d in outs[n].items():
            text = text.replace(b + "/", (os.path.relpath(d) if str(d).startswith(str(ROOT)) else str(d)) + "/")
        cost = max(r["cpu"], r["wall"]) / 3600 * CPU_HOUR + 2 * r["wall"] / 3600 * GIB_HOUR + IDLE / 3600 * (CPU_HOUR + 2 * GIB_HOUR)
        LEDGER.parent.mkdir(parents=True, exist_ok=True)
        with LEDGER.open("a") as f:
            f.write(json.dumps({"at": int(time.time()), "tool": tool, "wall": round(r["wall"], 1), "cpu": round(r["cpu"], 1), "cost": round(cost, 5)}) + "\n")
        said.append((n, text))
        sys.stderr.write(r["err"])
    for n, (tool, *_) in enumerate(jobs):
        mine = [t for j, t in said if j == n]
        ok = not any(r["code"] for (j, _, _), r in zip(runs, done) if j == n)
        if len(mine) > 1 and ok and all(t.count("\n") == 1 for t in mine):
            shots = sum(int(x) for t in mine for x in re.findall(r"(\d+) shots?\b", t))
            mine = [f"{tool}.mjs ok: {len(mine)} parts · {shots} shots · reports {mine[0].split('report ')[-1].strip()} and the like\n"]
        sys.stdout.write("".join(mine))
    return max(r["code"] for r in done)


if __name__ == "__main__":
    sys.exit(main())
