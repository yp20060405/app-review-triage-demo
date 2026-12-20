# App review triage with 40 fictional reviews

**Which bug would you test first?** Six new reviews describe a stability issue. Only one says exactly when the app closes.

[**Explore the live demo**](https://anticipate-app-review-triage.autumnalwood19.chatgpt.site/#explore) · [Sample reviews](reviews.csv) · [Example report (PDF)](sample-report.pdf) · [Follow Anticipate](https://bookworm2564.gumroad.com/subscribe)

## From a review to a test

> It keeps closing when I add my second photo.

This is review `C03` for Fieldnote 4.2. Select **Fieldnote → Crashes → Current** in the demo. Press **Next** twice to find it. Use **Copy issue brief** to capture the quote, version, store and suggested test.

1. Open a new note in 4.2, attach one photo, then add a second. Record whether the editor stays open.
2. Repeat with the same photos on 4.1. Check opening a saved photo (`C01`) and tapping Attach (`C05`) separately.
3. Keep the map freeze (`C02`), black screen (`C04`) and Trailbook route crash (`C13`) separate until a test shows a common cause.

## Reproduce the numbers

Download this repository, extract it, then open [index.html](index.html) in a browser. The interactive example runs offline. To cross-check its figures, run the following from the repository root with Python 3.6 or later. No packages, accounts or API keys are required.

```sh
python check_sample.py
```

| Review group | Previous release | Current release | Change |
| --- | ---: | ---: | ---: |
| One or two stars | 5/16 (31.25%) | 12/24 (50.00%) | +18.75 pp |
| Crashes, freezes and black screens | 1/16 (6.25%) | 6/24 (25.00%) | +18.75 pp |
| Sign-in | 1/16 (6.25%) | 3/24 (12.50%) | +6.25 pp |

The denominator is **all reviews in a period**. Each change is the difference in percentage points (pp) before rounding. A review share measures what people wrote. Measuring how often the app crashed would also require usage and crash logs.

The example covers two fictional apps across two releases each. [labels.csv](labels.csv) assigns a single topic to each of the 17 low ratings. The checker validates these fixed labels and the browser uses a prebuilt copy in `sample.js`. Editing the CSV files affects the checker only.

## Run a workflow on your own data

The separate [App Review Triage Kit for n8n · $19 once](https://bookworm2564.gumroad.com/l/hjzdb?utm_source=github&utm_medium=readme&utm_campaign=review_demo) includes an importable n8n workflow, editable keyword rules, a sample CSV and a setup guide. Supply your own n8n instance and English review CSV to generate a printable HTML brief and an issue log. The free demo uses fictional data and accepts no uploads.

