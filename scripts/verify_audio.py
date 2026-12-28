"""Run with Python 3, ffprobe and ffmpeg. Checks content integrity, not speaker identity."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def strings(record, keys):
    for key in keys.split():
        require(isinstance(record[key], str) and record[key].strip(), f"Invalid {key}: {record}")


def check(item):
    strings(item, "id scenarioId kind hakkaText pinyin mandarin listeningTip audioFile dialect "
                  "sourceRef sourceTrack sourceEntry sha256")
    name = item["id"]
    require(re.fullmatch(r"s\d\d_\d\d", name) and name.startswith(item["scenarioId"] + "_"), name)
    require(item["kind"] in ("word", "sentence", "dialogue"), name)
    if item["kind"] == "dialogue":
        strings(item, "dialogueGroupId speaker")
    require(type(item["difficulty"]) is int and 1 <= item["difficulty"] <= 3, name)
    require(item["dialect"] == "四县腔" and item["sourceRef"] == "HAC115", name)
    start, end = item["sourceRangeSec"]
    require(0 <= start < end and abs(end - start - item["durationSec"]) < .15, name)
    text = re.sub("[，。？！、]", "", item["hakkaText"])
    sounds = item["pinyin"].split()
    require(len(text) == len(sounds) and all(re.fullmatch("[a-z]+[ˋˊˇ]?", s) for s in sounds), name)
    require(isinstance(item["keywords"], list) and item["keywords"], name)
    for word in item["keywords"]:
        strings(word, "hakka pinyin mandarin")
        pos = text.index(word["hakka"])
        require(word["pinyin"].split() == sounds[pos:pos + len(word["hakka"])], name)
    require(item["audioFile"] == f"audio/{name}.mp3", name)
    path = PUBLIC / item["audioFile"]
    raw = path.read_bytes()
    require(sha256(raw).hexdigest() == item["sha256"], f"{name}: digest mismatch")
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                                     "-of", "json", path])
    info = json.loads(probe)
    stream, = info["streams"]
    require((stream["codec_name"], stream["sample_rate"], stream["channels"]) ==
            ("mp3", "24000", 1), f"{name}: wrong format")
    duration = float(info["format"]["duration"])
    require(.25 <= duration <= 12 and abs(duration - item["durationSec"]) < .002, name)
    result = subprocess.run(["ffmpeg", "-nostdin", "-xerror", "-i", path, "-af", "volumedetect",
                             "-f", "null", "-"], check=True, capture_output=True, text=True)
    match = re.search(r"mean_volume: (-?[\d.]+) dB", result.stderr)
    require(match and float(match[1]) > -40, f"{name}: silent or too quiet")
    return len(raw), duration, float(match[1])


def main():
    # Dialogue roles are training prompts, not claims about source speaker identity.
    data = json.loads((ROOT / "data/curriculum.json").read_text(encoding="utf8"))
    items = data["items"]
    scenarios = data["scenarios"]
    primer = data["listeningPrimer"]
    require(6 <= len(primer) <= 8 and all(isinstance(t, str) and t.strip() for t in primer), "primer")
    require(data["metadata"]["sources"][0]["id"] == "HAC115", "source")
    for scenario in scenarios:
        strings(scenario, "id title")
    counts = Counter(i["scenarioId"] for i in items)
    require(set(counts) == {s["id"] for s in scenarios} and 8 <= len(counts) == len(scenarios) <= 10,
            "scenario mismatch")
    for key in ("id", "audioFile", "sha256"):
        require(len({i[key] for i in items}) == len(items) >= 70, f"count or duplicate {key}")
    require(set((PUBLIC / "audio").rglob("*.mp3")) == {PUBLIC / i["audioFile"] for i in items},
            "missing or unlisted MP3")
    groups = {}
    for item in items:
        if item["kind"] == "dialogue":
            groups.setdefault(item["dialogueGroupId"], set()).add(item["speaker"])
    require(all(len(roles) >= 2 for roles in groups.values()), "incomplete exchange")
    with ThreadPoolExecutor(5) as pool:
        sizes, durations, levels = zip(*pool.map(check, items))
    total = sum(sizes)
    require(total <= 25_000_000, "bundle exceeds 25 MB")
    print(f"PASS {len(items)} items | {len(counts)} scenarios | {len(primer)} primer tips")
    print(" ".join(f"{k}={v}" for k, v in sorted(counts.items())))
    print("PASS schema, unique SHA-256, local files, MP3 24000 Hz mono, full decode")
    print(f"Duration {sum(durations):.3f} s ({min(durations):.3f}–{max(durations):.3f} s)")
    print(f"Mean volume {min(levels):.1f} to {max(levels):.1f} dBFS | {total:,} bytes")


if __name__ == "__main__":
    main()
