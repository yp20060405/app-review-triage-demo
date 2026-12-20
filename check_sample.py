"""Validate the two fictional review CSVs and compare their labeled topics."""

import csv
import re
import sys
from collections import Counter
from pathlib import Path

EXAMPLES = Path(__file__).resolve().parent
TOPICS = ("Crashes", "Sign-in", "Sync & data", "Billing", "Usability")
RELEASES = {
    "Fieldnote": {"previous": "4.1", "current": "4.2"},
    "Trailbook": {"previous": "1.5", "current": "1.6"},
}


def read_rows(filename, fields):
    rows = {}
    with (EXAMPLES / filename).open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream, strict=True)
        if sorted(reader.fieldnames or []) != sorted(fields):
            raise ValueError(f"{filename} requires columns {', '.join(fields)}")
        for row in reader:
            where = f"{filename} line {reader.line_num}"
            if None in row or not all(value and value.strip() for value in row.values()):
                raise ValueError(f"{where} has missing or extra fields")
            key = row["id"]
            if key in rows:
                raise ValueError(f"{where} repeats ID {key}")
            rows[key] = row
    return rows


def load_sample():
    reviews = read_rows("reviews.csv", "id app store version period rating review".split())
    labels = read_rows("labels.csv", ["id", "topic"])
    unknown = labels.keys() - reviews.keys()
    if unknown:
        raise ValueError(f"labels.csv refers to missing reviews {sorted(unknown)}")

    for key, row in reviews.items():
        app, period = row["app"], row["period"]
        if RELEASES.get(app, {}).get(period) != row["version"]:
            raise ValueError(f"{key} has an unexpected app, period or version")
        if row["rating"] not in ("1", "2", "3", "4", "5"):
            raise ValueError(f"{key} needs an integer rating from 1 to 5")
        if (int(row["rating"]) <= 2) != (key in labels):
            raise ValueError(f"{key} needs a label exactly when rated 1 or 2 stars")
        row["topic"] = labels[key]["topic"] if key in labels else None
        if row["topic"] and row["topic"] not in TOPICS:
            raise ValueError(f"{key} has an unknown topic {row['topic']!r}")

    counts = Counter((r["app"], r["period"]) for r in reviews.values())
    for app in RELEASES:
        for period, expected in (("previous", 8), ("current", 12)):
            actual = counts[app, period]
            if actual != expected:
                raise ValueError(f"Expected {expected} {period} reviews for {app}, found {actual}")
    if len(labels) != 17:
        raise ValueError(f"Expected 17 low-rating labels, found {len(labels)}")
    return list(reviews.values())


def compare(title, previous, current, topic=None):
    rates, cells = [], []
    for group in (previous, current):
        hits = sum(1 for r in group if r["topic"] and (topic is None or r["topic"] == topic))
        rate = 100 * hits / len(group)
        rates.append(rate)
        cells.append(f"{hits}/{len(group)} ({rate:.2f}%)")
    print(f"{title:<18} {cells[0]:>16} {cells[1]:>16} {rates[1] - rates[0]:+8.2f} pp")


def main():
    rows = load_sample()
    previous = [r for r in rows if r["period"] == "previous"]
    current = [r for r in rows if r["period"] == "current"]
    print(f"Checked {len(rows)} fictional reviews and 17 low-rating labels.")
    print("Shares use all reviews in each period. Changes are in percentage points.\n")
    print(f"{'Review group':<18} {'Previous':>16} {'Current':>16} {'Change':>11}")
    compare("1-2 stars", previous, current)
    for topic in TOPICS:
        compare(topic, previous, current, topic)

    print("\nCrashes by app (includes freezes and black screens)")
    for app, releases in RELEASES.items():
        before = [r for r in previous if r["app"] == app]
        after = [r for r in current if r["app"] == app]
        compare(app, before, after, "Crashes")
        for period, group in (("previous", before), ("current", after)):
            ids = [r["id"] for r in group if r["topic"] == "Crashes"]
            print(f"  {app} {releases[period]}  {', '.join(ids) or 'none'}")

    media = [r for r in current if r["app"] == "Fieldnote" and r["topic"] == "Crashes"
             and re.search(r"photo|picture|attach", r["review"], re.IGNORECASE)]
    if media:
        print("\nFieldnote photo and attachment reports")
        for row in media:
            print(f"  {row['id']}  {row['review']}")
        print("Try opening a photo and attaching a second one on 4.2. Repeat on 4.1.")
        print("These reports suggest a test. Confirm the cause separately.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, csv.Error) as error:
        sys.exit(f"Sample check failed. {error}")
