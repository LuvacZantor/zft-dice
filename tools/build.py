#!/usr/bin/env python3
"""Deterministic complete manual ZIP; Python 3 + Node 24, no pip/npm install.

Original model/texture hashes and GLB containers are validated during packaging.
Requires Dice So Nice at runtime; builder uses only Python/Node standard libraries.
"""
import argparse
import ast
import hashlib
import json
import pathlib
import re
import subprocess
import struct
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def run(args, cwd):
    result = subprocess.run(args, cwd=cwd, text=True, capture_output=True)
    if result.returncode:
        raise RuntimeError(f"Command failed: {args!r}\n{result.stdout}\n{result.stderr}")
    return result.stdout


def tests(cwd):
    output = run(["node", "--test", "--test-reporter=tap", "tests/contracts.test.mjs"], cwd)
    totals = {key: int(re.search(rf"(?m)^# {key} (\d+)$", output).group(1))
              for key in ("tests", "pass", "fail", "skipped")}
    assert totals["tests"] == totals["pass"] and totals["fail"] == totals["skipped"] == 0
    return {**totals, "method": "offline adapters; not Foundry Core", "output": output}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out-dir", type=pathlib.Path, default=ROOT.parent / "dist")
    args = parser.parse_args()
    output = args.out_dir.resolve()
    output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((ROOT / "module.json").read_text())
    provenance = json.loads((ROOT / "BUILD-PROVENANCE.json").read_text())
    includes = json.loads((ROOT / "tools/package-files.json").read_text())
    assert len(includes) == len(set(includes))
    for name in includes:
        p = pathlib.PurePosixPath(name)
        assert not p.is_absolute() and ".." not in p.parts
        assert (ROOT / name).is_file() and not (ROOT / name).is_symlink(), name
    actual = {p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*")
              if p.is_file() and ".git" not in p.relative_to(ROOT).parts
              and "__pycache__" not in p.parts}
    assert actual == set(includes), f"Unclassified/missing source paths: {actual ^ set(includes)}"
    assert manifest["id"] == "zft-dice"
    version = manifest["version"]
    assert version == provenance["version"] == "14.0.0-dev.1"
    assert manifest["compatibility"] == {"minimum": "14", "maximum": "14"}
    assert manifest["relationships"]["requires"] == [{"id": "dice-so-nice", "type": "module", "compatibility": {"minimum": "6.4.5"}}]
    assert not manifest.get("scripts")
    protected = [entry for entry in provenance["baselineFiles"] if entry["path"].startswith("assets/")]
    for entry in protected:
        data = (ROOT / entry["path"]).read_bytes()
        assert len(data) == entry["bytes"] and digest(data) == entry["sha256"], entry["path"]
        if entry["path"].endswith(".glb"):
            assert struct.unpack_from("<III", data) == (0x46546c67, 2, len(data))
            offset, chunks = 12, []
            while offset < len(data):
                size, kind = struct.unpack_from("<II", data, offset)
                offset += 8
                assert size % 4 == 0 and offset + size <= len(data)
                chunks.append((kind, data[offset:offset + size]))
                offset += size
            assert offset == len(data) and chunks[0][0] == 0x4e4f534a
            model = json.loads(chunks[0][1])
            for item in model.get("buffers", []) + model.get("images", []):
                assert not item.get("uri") or item["uri"].startswith("data:"), entry["path"]
        elif entry["path"].endswith(".webp"):
            assert data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    assert len(protected) == 21
    source = (ROOT / "scripts/zft-dice.js").read_text()
    assert re.search(r'const VERSION = "([^"]+)"', source).group(1) == version
    for name in manifest.get("esmodules", []) + manifest.get("styles", []):
        assert name in includes
    for target in re.findall(r'"modules/zft-dice/([^"\n]+)"', source):
        assert target in includes, target
    assert len([p for p in includes if p.endswith(".glb")]) == 18
    for name in includes:
        if name.endswith(".json"):
            json.loads((ROOT / name).read_text())
        elif name.endswith((".js", ".mjs")):
            run(["node", "--check", str(ROOT / name)], ROOT)
        elif name.endswith(".py"):
            ast.parse((ROOT / name).read_text(), filename=name)
    source_tests = tests(ROOT)
    archive = output / f'zft-dice-v{version}.zip'
    entries = []
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name in sorted(includes):
            data = (ROOT / name).read_bytes()
            member = f'zft-dice/{name}'
            info = zipfile.ZipInfo(member, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
            entries.append({"path": member, "bytes": len(data), "sha256": digest(data)})
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        assert z.namelist() == [e["path"] for e in entries]
        assert "zft-dice/module.json" in z.namelist()
        assert {pathlib.PurePosixPath(x).parts[0] for x in z.namelist()} == {"zft-dice"}
        with tempfile.TemporaryDirectory(prefix="zft-dice-package-check-") as temp:
            z.extractall(temp)
            extracted = pathlib.Path(temp) / "zft-dice"
            for entry in entries:
                assert digest((pathlib.Path(temp) / entry["path"]).read_bytes()) == entry["sha256"]
            extracted_tests = tests(extracted)
    report = {
        "module": manifest["id"], "version": version, "channel": "complete manual-install ZIP",
        "baseBranch": provenance["baseBranch"], "baseCommit": provenance["baseCommit"],
        "commit": None, "sourceState": "local uncommitted V14 changes; GitHub unchanged",
        "target": provenance["target"], "node": run(["node", "--version"], ROOT).strip(),
        "archive": archive.name, "archiveSha256": digest(archive.read_bytes()),
        "archiveBytes": archive.stat().st_size, "fileCount": len(entries), "files": entries,
        "checks": {"json": "PASS", "javascriptSyntax": "PASS", "pythonSyntax": "PASS",
                   "manifestAndTemplatePaths": "PASS", "versionConsistency": "PASS",
                   "completePackageInventory": "PASS", "zipCRCAndStructure": "PASS", "extractedHashes": "PASS",
                   "allOriginalModelsAndTextures": "PASS: 21 original asset SHA-256 values unchanged",
                   "glbContainersAndExternalUris": "PASS"},
        "sourceTests": source_tests, "extractedTests": extracted_tests,
        "liveAcceptance": "NOT TESTED", "githubWrites": [], "deployment": False,
        "upstreamContractProbe": provenance["upstream"]["probe"],
        "assetChecks": provenance["assetChecks"]
    }
    report_path = output / f'zft-dice-v{version}-build-report.json'
    report_path.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({"archive": str(archive), "sha256": report["archiveSha256"],
                      "bytes": report["archiveBytes"], "files": len(entries),
                      "sourceTests": source_tests["pass"], "extractedTests": extracted_tests["pass"],
                      "report": str(report_path)}, indent=2))


if __name__ == "__main__":
    main()
