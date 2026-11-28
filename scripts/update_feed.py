"""Write the channel's newest uploads to data/latest.json (no API key needed).

On any failure the script exits with an error and leaves the existing file as it is.
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

CHANNEL_ID = "UCg4DALoi01s5kqURz0xgWxw"
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
OUTPUT = Path(__file__).resolve().parent.parent / "data" / "latest.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def clean_title(title):
    """Drop hashtags so titles read well on the website."""
    return " ".join(re.sub(r"#\S*", "", title).split()) or "New craft idea"


def parse(xml_bytes, limit=12):
    items = []
    for entry in ET.fromstring(xml_bytes).findall("a:entry", NS)[:limit]:
        video_id = entry.findtext("yt:videoId", namespaces=NS)
        if not video_id or not re.fullmatch(r"[\w-]{11}", video_id):
            continue
        items.append({
            "id": video_id,
            "title": clean_title(entry.findtext("a:title", "", NS)),
            "published": entry.findtext("a:published", "", NS),
            "url": f"https://www.youtube.com/watch?v={video_id}",
        })
    return items


def main():
    with urllib.request.urlopen(FEED_URL, timeout=30) as response:
        items = parse(response.read())
    if not items:
        sys.exit("Feed returned no videos; keeping the existing file.")
    OUTPUT.write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Saved {len(items)} items to {OUTPUT}")


if __name__ == "__main__":
    main()
