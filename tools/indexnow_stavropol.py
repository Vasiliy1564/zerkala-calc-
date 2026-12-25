#!/usr/bin/env python3
"""Notify Yandex only for this site's public sitemap URLs. No credentials required."""
import argparse
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

HOST = "zerkalo-pro-stavropol.ru"
ROOT = "https://" + HOST + "/"
KEY_FILE = Path("d67a4cbc49ce3911417850346c01ec364834747840ad1c293c6e52cfd078ea57.txt")
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
ENDPOINT = "https://yandex.com/indexnow"

def sitemap_urls(data):
    entries = ET.fromstring(data).findall("s:url", NS)
    result = {}
    for entry in entries:
        url = entry.findtext("s:loc", namespaces=NS)
        u = urlsplit(url)
        assert u.scheme == "https" and u.netloc == HOST and not u.query and not u.fragment, url
        result[url] = entry.findtext("s:lastmod", namespaces=NS)
    return result

def get(url):
    request = urllib.request.Request(url, headers={"User-Agent": "ZerkaloPro-IndexNow/1.0"})
    with urllib.request.urlopen(request, timeout=15) as result:
        if result.geturl() != url:
            raise ValueError("Unexpected redirect: " + url)
        return result.read()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--before", required=True)
    parser.add_argument("--submit", action="store_true")
    args = parser.parse_args()
    key = KEY_FILE.read_text(encoding="utf-8").strip()
    assert re.fullmatch(r"[a-zA-Z0-9-]{8,128}", key)
    assert KEY_FILE.name == key + ".txt"
    sitemap = sitemap_urls(Path("sitemap.xml").read_bytes())
    changed = set(subprocess.check_output(
        ["git", "diff", "--name-only", args.before, "HEAD"], text=True
    ).splitlines())
    # Initial enablement sends the newly established domain's sitemap once.
    urls = sorted(u for u in sitemap if KEY_FILE.name in changed
                  or (urlsplit(u).path.lstrip("/") or "index.html") in changed)
    print("Selected URL count:", len(urls), flush=True)
    for url in urls:
        assert Path(urlsplit(url).path.lstrip("/") or "index.html").is_file(), url
        print("URL:", url, flush=True)
    if not urls or not args.submit:
        print("Dry run or no changed public pages; no request sent.")
        return
    # Wait until the public Pages deployment serves the current key and sitemap.
    for attempt in range(24):
        try:
            if get(ROOT + KEY_FILE.name).decode().strip() != key:
                raise ValueError("Verification file mismatch")
            if sitemap_urls(get(ROOT + "sitemap.xml")) != sitemap:
                raise ValueError("Sitemap not current")
            for url in urls:
                if not get(url):
                    raise ValueError("Empty page: " + url)
            break
        except (OSError, ValueError, ET.ParseError) as exc:
            print("Waiting for public deployment:", type(exc).__name__, flush=True)
            if attempt == 23:
                raise
            time.sleep(10)
    payload = json.dumps({"host": HOST, "key": key,
                          "keyLocation": ROOT + KEY_FILE.name,
                          "urlList": urls}).encode()
    request = urllib.request.Request(ENDPOINT, data=payload, method="POST",
              headers={"Content-Type": "application/json; charset=utf-8",
                       "User-Agent": "ZerkaloPro-IndexNow/1.0"})
    try:
        with urllib.request.urlopen(request, timeout=40) as response:
            status = response.status
    except urllib.error.HTTPError as error:
        status = error.code
    print("IndexNow Yandex HTTP status:", status, flush=True)
    if status == 200:
        print("URLs accepted by Yandex; indexing is not guaranteed.")
    elif status == 202:
        print("Request accepted; Yandex key verification pending.")
    else:
        sys.exit("IndexNow request was not accepted.")

if __name__ == "__main__":
    main()
