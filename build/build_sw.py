"""
Update VERSION and DATA_VERSION in sw.js using SHA-1 hashes of
app shell files and data/*.json files. Run before committing changes
to index.html, manifest.webmanifest, icons, or data/*.json.
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SW_FILE = ROOT / "sw.js"

SHELL_FILES = [
    ROOT / "index.html",
    ROOT / "manifest.webmanifest",
    ROOT / "favicon.png",
    ROOT / "apple-touch-icon.png",
    ROOT / "icon-192.png",
    ROOT / "icon-512.png",
    ROOT / "icon.svg",
]
DATA_FILES = sorted((ROOT / "data").glob("*.json"))


def hash_files(paths):
    h = hashlib.sha1()
    for p in paths:
        if p.exists():
            h.update(p.name.encode("utf-8"))
            h.update(p.read_bytes())
    return h.hexdigest()[:12]


def main():
    shell_ver = "v" + hash_files(SHELL_FILES)
    data_ver = "v" + hash_files(DATA_FILES)

    text = SW_FILE.read_text(encoding="utf-8")
    new_text, n1 = re.subn(
        r'(const VERSION\s*=\s*")[^"]*(";)',
        rf'\g<1>{shell_ver}\g<2>',
        text,
        count=1,
    )
    new_text, n2 = re.subn(
        r'(const DATA_VERSION\s*=\s*")[^"]*(";)',
        rf'\g<1>{data_ver}\g<2>',
        new_text,
        count=1,
    )
    if n1 == 0 or n2 == 0:
        raise SystemExit("sw.js ichida VERSION yoki DATA_VERSION topilmadi.")

    if new_text == text:
        print(f"[=] sw.js o'zgarishsiz (VERSION={shell_ver}, DATA_VERSION={data_ver})")
    else:
        SW_FILE.write_text(new_text, encoding="utf-8")
        print(f"[+] sw.js yangilandi: VERSION={shell_ver}, DATA_VERSION={data_ver}")


if __name__ == "__main__":
    main()
