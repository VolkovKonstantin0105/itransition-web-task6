import os
import csv
import time
import requests
from urllib.parse import quote

API = "https://archive.org"
OUTPUT = "source"
TARGET = 50
MAX_SIZE = 150 * 1024 * 1024

GENRES = [
    "science fiction", "space", "horror", "haunted house",
    "comedy", "drama", "action", "city", "nature", "adventure"
]

os.makedirs(OUTPUT, exist_ok=True)

session = requests.Session()
session.headers.update({"User-Agent": "MovieTrailerDownloader/1.0"})

downloaded = set()
manifest = []

def search_items(term):
    query = (
        'mediatype:movies AND licenseurl:http* AND '
        f'(title:"{term}" OR subject:"{term}")'
    )

    response = session.get(
        f"{API}/advancedsearch.php",
        params=[
            ("q", query),
            ("fl[]", "identifier"),
            ("rows", "100"),
            ("output", "json")
        ],
        timeout=30
    )
    response.raise_for_status()
    return response.json()["response"]["docs"]

def allowed_license(metadata):
    data = metadata.get("metadata", {})
    license_url = str(data.get("licenseurl", "")).lower()
    rights = str(data.get("rights", "")).lower()

    if "public domain" in rights:
        return True

    if "creativecommons.org/licenses/" not in license_url:
        return False

    return any(x in license_url for x in [
        "/by/", "/by-sa/", "/by-nc/", "/by-nc-sa/"
    ])

def download_item(identifier):
    response = session.get(
        f"{API}/metadata/{quote(identifier)}",
        timeout=30
    )
    response.raise_for_status()
    metadata = response.json()

    if not allowed_license(metadata):
        return None

    candidates = []

    for file in metadata.get("files", []):
        name = file.get("name", "")
        size = int(file.get("size", 0) or 0)

        if (
            name.lower().endswith(".mp4")
            and 1_000_000 < size <= MAX_SIZE
            and "thumb" not in name.lower()
            and "sample" not in name.lower()
        ):
            candidates.append((size, name))

    if not candidates:
        return None

    candidates.sort()
    _, filename = candidates[0]

    number = len(downloaded) + 1
    output_path = os.path.join(
        OUTPUT, f"clip-{number:03d}.mp4"
    )

    url = (
        f"{API}/download/{quote(identifier)}/"
        f"{quote(filename, safe='')}"
    )

    with session.get(url, stream=True, timeout=60) as response:
        response.raise_for_status()

        with open(output_path, "wb") as file:
            for chunk in response.iter_content(1024 * 1024):
                if chunk:
                    file.write(chunk)

    if os.path.getsize(output_path) < 100_000:
        os.remove(output_path)
        return None

    return {
        "file": os.path.basename(output_path),
        "title": metadata.get("metadata", {}).get("title", identifier),
        "identifier": identifier,
        "license": metadata.get("metadata", {}).get("licenseurl", "Public domain"),
        "source": f"{API}/details/{identifier}"
    }

for genre in GENRES:
    if len(downloaded) >= TARGET:
        break

    print(f"\nПоиск: {genre}")

    try:
        items = search_items(genre)
    except Exception as error:
        print(f"Ошибка поиска: {error}")
        continue

    for item in items:
        if len(downloaded) >= TARGET:
            break

        identifier = item.get("identifier")

        if not identifier or identifier in downloaded:
            continue

        try:
            result = download_item(identifier)

            if result:
                downloaded.add(identifier)
                manifest.append(result)
                print(
                    f"[{len(downloaded)}/{TARGET}] "
                    f"{result['file']} — {result['title']}"
                )
                time.sleep(1)

        except Exception as error:
            print(f"Пропуск {identifier}: {error}")

with open("video_sources.csv", "w", newline="", encoding="utf-8-sig") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=["file", "title", "identifier", "license", "source"]
    )
    writer.writeheader()
    writer.writerows(manifest)

print(f"\nСкачано видео: {len(downloaded)} из {TARGET}")
print(f"Папка: {os.path.abspath(OUTPUT)}")
print("Источники и лицензии: video_sources.csv")
