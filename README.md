# The data story

This folder is the website "Who moves first: the crowd or the market?".
It is a plain static site: one page, one stylesheet, one script. GitHub Pages serves it as it is (the empty file `.nojekyll` tells it not to run Jekyll).

| File | What it is |
| --- | --- |
| `index.html` | The whole story: the question, four rounds, five replays, verdict, limits |
| `assets/css/story.css` | Layout, fonts and colours |
| `assets/js/story.js` | Draws the interactive figures and their view buttons, the tabs of the replays, the 128 squares |
| `assets/fig/story_data.js` | The data of the interactive figures. **Generated**, do not edit |
| `assets/vendor/world_110m.js` | The world outline of the two maps, the file plotly.js would otherwise download (`cdn.plot.ly/un/world_110m.json`), stored so that the maps also draw where a page may only load its own files |
| `assets/data/*.csv` | The small tables behind the figures; the page links to them |
| `assets/img/*.png` | Figures written by the analysis code |

## Look at it

```bash
python -m http.server 8000 --directory datastory     # then open http://localhost:8000
```

Opening `index.html` directly from disk also works.

## Change the text

Edit `index.html`; each section starts with a comment line (`ROUND 1`, `ROUND 2`, ...).
Every number in the text must agree with the notebook: see the table at the end of this file before changing one.

## Rebuild the figures

```bash
python -m src.scripts.build_datastory_figures
```

This needs no private data. It reads the tables in `assets/data/`, the 128 annotations in `data/historical_review/`, the two layer tables in `data/processed/` and the executed notebook, and writes `assets/fig/story_data.js`, `assets/data/historical_cases.csv`, copies of the two layer tables and `assets/img/holdings_overview.png`. The figure code is in `src/viz/datastory.py`, its tests in `tests/test_viz_datastory.py`.

The two layer tables (readers by country, the companies around the United Natural Foods event) come from public sources and have their own script, which also needs no private data:

```bash
export ADA_CONTACT_EMAIL=<your address>      # Wikimedia asks for a contact
python -m src.scripts.build_story_layers     # a few minutes on a first run
```

It writes `data/processed/story_layers_countries.csv` and `data/processed/story_network.csv` (described in `data/README.md`); the code is in `src/models/story_layers.py`, its tests in `tests/test_story_layers.py`.

Which figure comes from where:

| Figure on the page | Interactive? | Written by | Needs the private data |
| --- | --- | --- | --- |
| Five timelines | yes | `build_datastory_figures` from `editorial_daily.csv` | no (the CSV itself: `build_editorial_story`, yes) |
| Five events side by side (three measures, three sort orders) | yes | `build_datastory_figures` from `editorial_summary.csv` and `editorial_daily.csv` | no |
| Network of 16 June 2017 (market view, readers view) | yes | `build_story_layers`, then `build_datastory_figures` | no |
| Maps of readers by country (Infosys, Apple), day by day | yes | `build_story_layers`, then `build_datastory_figures` | no |
| 128 squares, kinds of event | yes | `build_datastory_figures` from the frozen annotations | no |
| Main result, event by event | yes | `build_story_figures` writes `t1_differences.csv` (the 2,451 differences in logs, no identifiers), `build_datastory_figures` draws it | yes, for the table |
| Variants, regression, direction of shocks, filing types, filing ranking | no | `build_story_figures` | yes |
| Robinhood holders | no | taken from the executed notebook (`plot_holdings_overview`) | no |

A figure without its data keeps its static image: the page never shows an empty frame. The three newest figures have no static image; the comparison and the network carry their numbers as a table under the chart, and the maps are described in the text below them.

A map is drawn only for an event read in at least three countries on one day (`MAP_MIN_COUNTRIES`): Infosys and Apple. Penn National and United Natural Foods pass the bar in the United States only, Proteon nowhere; the page says so in a sentence.

## Look and colours

A white page, bold blue headings (Open Sans) over serif text (Lora), one column of 920 px, a gradient header that runs from the crowd's blue to the market's orange. The two fonts are loaded from Google Fonts; without a connection the page falls back to the system's serif and sans fonts. The sketch at the top of the page and the icons are drawn in `index.html` itself (inline SVG), so there are no picture files to keep.

The page has three widths. From 980 px up, the menu shows all its links; below, they fold behind a "Menu" button. Down to 620 px the page keeps its columns (picture beside text, icons and numbers side by side), which is also what a laptop shows when the browser is zoomed to 200%. Below 620 px, on phones, the columns stack. The header also follows the height of the window, so it never fills a short window alone.

Readers are blue (`#257de0`), trading volume is orange (`#f47230`), the price is green (`#00b894`), everywhere on the page. In the hand check, evidence is violet: dark for validated, light for probable; unexplained cases are grey or hollow. Both palettes were checked for colour-blind readers (deuteranopia, protanopia, tritanopia) before use.

## Publish it

The published page is this folder as it is committed: nothing is copied by hand. The team repository is private and GitHub Pages serves a branch from its root, so the site has its own public repository, which receives the history of this folder and nothing else.

Once, by whoever owns the public repository (run from the root of this repository):

```bash
gh repo create who-moves-first --public
git remote add pages git@github.com:<your-github-name>/who-moves-first.git
git subtree push --prefix datastory pages main
gh api -X POST repos/<your-github-name>/who-moves-first/pages -f "source[branch]=main" -f "source[path]=/"
```

After every change to this folder, once it is committed:

```bash
git subtree push --prefix datastory pages main
```

`git subtree push` sends the commits that touch `datastory/`, with this folder as the root of the public repository (`index.html` and `.nojekyll` at the top), so the page online is always a commit of this repository. The site appears at `https://<your-github-name>.github.io/who-moves-first/` after a minute or two. All links inside the site are relative, so the repository can have any name. Put the address on the `**Data story:**` line at the top of the main `README.md`.

## Before the hand-in

- **The address of the page.** The `**Data story:**` line of the main `README.md` answers "not found": the public repository it points to was never created. Publish as described above and put the working address there.
- **No figure is highlighted any more.** Should one be shown in yellow again (`<mark>`), it is not a current value: the `TODO` comment above it says where the value comes from.
- **Figures that the notebook does not show yet.** They are current, read from `data/interim/` or computed on this branch, but a number on the page must be in the notebook. Round 2, "Before or after?": bring `plot_attention_timing` (`src/viz/key_dates.py`) back into section 8.2. Round 1, checks and verdict 2: show `g1_splits(result)` (`src/models/primary.py`) in section 7.1, and `ho.null_summary(result, "AV[0]", tested(result, g1_index(ev)))` (`src/models/holders.py`) in section 7. Round 1, checks: the table of each event against its own comparison days (four rows) and the effect for an event with no gap go into section 7, with the trimmed means of T1. Round 4 and verdict 4: skewness and trimmed means of the holder differences go into section 9.2.
- **The shape of the two averages.** Settled, and said on the page and in the text of the notebook: for trading the average is a slight tilt of a wide pile, symmetric in logs; for the holders the pile is skewed to the right and a minority of events carries most of the average. One detail is left: the first lines of `src/scripts/build_story_figures.py` still describe the histogram as "a few strong events, most small".
- **Out-of-sample result.** Done: the box at the end of Round 1 and the last line of "What our data cannot say" give the 2021-2025 result (notebook section 7.2).
- **Title inside the holdings image.** `holdings_overview.png` still says "tripled"; the code says "almost tripled", and the image changes with the next run of the notebook followed by `build_datastory_figures`.
- **Hand check in the notebook.** The numbers of the 128 cases and the five replays are in `docs/historical_events_final.md` and in the tables here, not yet in `results.ipynb`.
- **Five replays against six rule-picked events.** The page shows five events chosen by hand and says so. The main `README.md`, `docs/story_rule.md` and notebook section 9.4 still describe six events picked by a rule. One of the two has to change.
- **Old files.** `assets/img/story_*.png` and `assets/img/stories.csv` belong to the six rule-picked events and are not used by the page.
- **The network uses a second price source.** Its price changes come from Yahoo Finance and are the whole move of each share; the rest of the page uses the Kaggle prices and the company's own part. The caption says so (United Natural Foods: −11.0% there, −10.3% in its replay). With the private data, the same table could be computed from `day_layers.parquet` and `prices.parquet`, which would also bring back the wholesalers Yahoo no longer serves; decide whether that is worth it.
- **The network's companies are partly chosen by hand** (Walmart, Costco, Target), and the layers are illustrations: neither the network, the maps nor the comparison is in `results.ipynb`. Task B of `docs/remaining_work.md` (readers by country) is done by `build_story_layers`; its Google Trends half is not.

## Where each number comes from

Sections refer to `results.ipynb`. Check here before changing a number in the text.

| On the page | Source |
| --- | --- |
| 3,742 companies, 2,188 with an article | Section 6, table "from the raw dataset to the events" |
| 12,649 bursts of readers | Section 5, event counts |
| 2,451 weekend events; +5.1% (+1.9% to +8.3%); median +2.7%; 52% | Section 7, test T1 |
| From a hundredth of the comparison volume to 26 times it (caption of the histogram) | `assets/img/t1_differences.csv`: the smallest difference is −99.0%, the largest +2,487% |
| +5.0% without the top and the bottom 1% of events, +3.9% without 5% on each side; almost half of the events below their comparison days | `assets/img/t1_differences.csv`: means of the 2,451 differences in logs after leaving out 25 and 123 events at each end, as percent; 52% are above zero. Quoted in the text of Section 7, to be printed by a cell there |
| Out of sample, 2021 to 2025: 2,534 events; +5.6% (+2.6% to +8.7%); median +1.1%; 51%; +4.7% without the top and the bottom 1% of events; +0.8% (−2.1% to +3.9%) with the first comparison days, −2.2% before | Section 7.2, from `data/processed/oos/primary_tests.csv` and `t1_differences.csv` (both written by `ADA_PERIOD=oos python -m src.scripts.run_primary_tests`) |
| Sunday starts on 2021 to 2025: +4.9% (+1.3% to +8.6%), 1,195 events; also in verdict 2 | `data/processed/oos/primary_splits.csv`, row "Sunday" |
| Both periods priced by Yahoo Finance | the Kaggle description of the Stock Market Dataset: "retrieved from Yahoo finance via yfinance" |
| 2021 to 2025: companies still listed in September 2026 | `docs/primary_tests.md`, "Out-of-sample test: source, universe and links" (SEC ticker file of 2026-09-27) |
| 95 of the 2,451 start on a market holiday | `data/interim/primary_splits.csv` (`g1_splits`), row "holiday" |
| −0.7% (−3.2% to +1.9%) before; −0.11% (−0.30% to +0.07%), 9,892 events after | Section 7, tests T2 and T3 |
| −2.2% with the first comparison days; +3.3% to +6.8% across variants | Section 7.1, robustness |
| Each event against its own comparison days before the event: readers −2.4% and +3.4%, trading volume −1.0% and −0.2%; −0.11, −0.04, +0.15 and −0.01 standard deviations; 2,451 events, 38,923 comparison days; +5.1% (+2.3% to +8.1%) for an event with no gap at all | Computed on this branch (comment of 8 December on pull request 50). Per event: `es.window_means` of `panel.log_attention` and `panel.log_volume` over `es.MATCH_WINDOW` and over days −10 to −1, the event minus the mean of its own comparison days; then the mean over events, out of logs, and that mean divided by the standard deviation of the gaps. The no-gap effect is clustered by company and date like T1; without the gaps the same code gives T1 itself, +5.06% (+1.94% to +8.27%). To be shown in Section 7 |
| 15.5% against 15.1% late filings; +4.0% (+0.6% to +7.4%) without them | Section 7.1, late filings |
| +4.0% where the share opens almost flat | Section 7.1, opening move |
| +4.2% (+2.1% to +6.3%), two million company-days | Section 7.1, regression |
| Saturday +7.0% (+2.9% to +11.3%), 1,240 events; Sunday +3.5% (−0.4% to +7.6%), 1,116; holiday starts −1.7% (−18.5% to +18.6%), 95; also in verdict 2 | `data/interim/primary_splits.csv`, run of 18 November (`g1_splits`). To be shown in Section 7.1 |
| +4.5% (+1.3% to +7.9%), 1,801 events without raised attention the day before; +6.6% (+1.6% to +11.9%), 650 events with it | `data/interim/primary_splits.csv` (`g1_splits`), rows "attention the day before". To be shown in Section 7.1 |
| About a quarter of the weekend events with readers already raised the day before (650 of 2,451) | Section 5, text; the count from the row above |
| 49.3% of comparison days above their peers, 2,387 events | `ho.null_summary(result, "AV[0]", tested(result, g1_index(ev)))`, computed on this branch. To be shown in Section 7 |
| Exxon and Boeing, each return split in three | Section 8 |
| 58,098 big market days, 3,690 companies | Section 8.1 |
| 7.4% against 2.2%; 5.9%, 1.5%, 63.1%, 29.5% of 26,535 days (the hundred squares, rounded to 6, 1, 63, 30) | Section 8.2, tests B1 and B2 |
| 0.36%, 0.67%, 4.17%, 0.88%, 0.37% of 27,154 big market days, against 0.32% of ordinary days: the session on which the burst of readers starts | `data/interim/key_date_attention_timing.csv`, run of 18 November (`attention_timing`). To be shown in Section 8.2 |
| 4.5%, 6.9%, 13.6% by strength; 15% when price and volume both jump | Section 8.2, breakdown |
| −0.70 points (−1.37 to −0.03), 22,812 moves | Section 8.3 |
| +15.7 points (12.7 to 18.7), −4.2 points, base about 7% | Section 9.1, filings next to a shock |
| +124% volume, +1.4, +8.8, +5.3, +4.1 points | Section 9.1, filing ranking |
| 128, 90, 75, 15, 18, 20; 54 and 36 of 64; 50 and 25; 69.7%, 60.6%; counts by kind of event | `assets/data/historical_coverage.csv`, `historical_category_counts.csv`, `docs/historical_events_final.md` |
| +0.22% (+0.10% to +0.34%), 790 events; −0.02%; 49% | Section 9.2, test R1 |
| Holders: +0.08% without the top and the bottom 5% of events; −0.03% for comparison days alone; skewed to the right | Computed on this branch (comment of 8 December on pull request 50): skewness of the R1 differences 1.86, against 0.75 for comparison days alone; mean +0.18% without the top and bottom 1%, +0.08% without 5% on each side. The −0.03% is also in the table of Section 9.2 (`null_median_difference`). To be printed in Section 9.2 |
| 1% more holders with 7.3% more volume; +4.9% of +6.6% | Section 9.2, holders against volume |
| Every number of the five replays | `assets/data/editorial_events.csv`, `editorial_summary.csv`, `editorial_daily.csv` |
| Five events side by side: 3.7, 11, 61, 5.8 and 8.3 times a normal day (normal: 10,370; 2,396; 218; 84; 11 readers) | `comparison_table` in `src/models/story_layers.py`, from the two tables above: readers on the first day of the burst over the median of the 14 days before |
| Network: 866 to 50,616 readers for Whole Foods; nine of eleven shares fell, by 2.7% to 11.0%; Walmart, Costco, Target −4.7% to −7.2% and 1.2 to 1.4 times their normal readers; Kroger −19% the day before; every bubble | `assets/data/story_network.csv` |
| $42 a share for Whole Foods | the merger announcement linked in the caption |
| Maps: India 20,037, United States 5,075, United Kingdom 743 of 26,998 readers; Apple in 6 or 7 countries before, 19 countries and twelve language editions on 3 August 2018; Penn National 12,831 of 13,361 in the United States | `assets/data/story_layers_countries.csv` (the totals 26,998 and 13,361 are the readers of the replays) |
| Nine in ten against 28% with an article; 8,049 securities | Section 3 and the main `README.md` |
