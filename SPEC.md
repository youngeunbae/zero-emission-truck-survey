# SPEC: Who's Ready for Zero-Emission Trucks?

*Interactive truck-choice simulator and survey results from California heavy-duty fleet operators*

Draft v0.6 · 2026-12-16 · Owner: Yune · Status: for review

This is the build spec for the dashboard. It says **what** to build, **with what**, and **how we'll know it's done**. Wording, chart choices and on-screen text come from the design file `docs/design.md` (a public-safe copy of the brainstorm, v5, with later decisions added; the full brainstorm stays private). Where the two disagree, the design file wins on wording and this spec wins on structure and behavior.

---

## 1. Goal and audience

**Goal.** A fast, polished, public dashboard that presents a 2023–2024 survey of 71 California drayage fleet operators: who they are, their views on zero-emission trucks and policy, how they would charge, and a truck-choice simulator built on the estimated choice model.

**Audiences, in priority order**
1. **Recruiters and interviewers** (product managers, research scientists, mixed-methods and marketing researchers). They give it about 2 minutes, often on a phone, from a link on youngeunbae.github.io. It must load fast, look finished and make the main findings obvious without reading.
2. **Policymakers and ZEV industry stakeholders.** They need plain language, clear caveats and citations.
3. **Researchers.** They need the method ("Show the math"), the parameter table, how to cite, and readable code.

**Success looks like**
- A first-time visitor understands the headline findings from the "At a glance" summary in under 30 seconds.
- A visitor can change a simulator setting and see the result update with no lag.
- The repository reads as a professional project: clear README, tests that pass, the R-to-TypeScript check of the model.

## 2. Scope

**In v1**
- An "At a glance" summary (context + KPI cards) above the tabs, then 4 tabs: Fleet overview, Choice simulator, Policy & technologies, Charging behavior (design §1–5).
- About page (design §8), footer with license and citation.
- One compare-by control: fleet size (small / large), off until picked (design §6).
- Both chart options for the four views in design §10, behind a "Chart style" toggle.
- Tidy trees with branch thickness from counts (design §11, part 1). Trunks use a fixed width until Yune supplies parent counts.
- Light and dark mode; mobile layout (design §9).

**Dashboard versions** (one site, one codebase, shared components)

| Route | Version | Filter behavior |
|---|---|---|
| `/` | Main | Compare-by fleet size (the v1 design) |
| `/v/single` | Single filter | One filter that subsets every chart (All / Small / Large) |
| `/v/two-filters` | Two filters | Fleet size × ZEV adoption status (`adopter_zev`: already runs zero-emission trucks or not) |

The version is a setting read from the route, not a separate app. All three share the same data, charts and simulator. A small "Dashboard version" switcher in the footer links between them.

**Later (v2 and beyond)**
- Annual revenue as an extra compare-by variable: under $15M vs $15M or more, leaving out "Decline to state".
- Two more tidy trees on the Charging tab, from the Charging Infrastructure paper's qualitative Figs. 5 and 7 (reasons for charging location, reasons for station access). This needs new aggregate files in the same layout as 02/03 (Yune to provide).
- Quotes on tidy-tree click (needs IRB/consent check and a new `07_qual_quotes.csv`).
- Perception box plots, confidence bands in the simulator, trunk thickness from parent counts.

**Out of scope**: user accounts, a server or database, cookies, anything that identifies an individual visitor.

## 3. Tech stack (decided 2026-12-11)

| Layer | Choice | Why |
|---|---|---|
| Build | **Vite** | Fast dev server, simple static build |
| Language | **TypeScript** (strict mode) | Catches errors before the page loads; agents work well with it |
| UI | **React** | Most widely known; best agent support |
| Accessible controls | **Radix UI primitives** (Tabs, Slider, Dialog, Toggle Group, Tooltip) | Keyboard and screen-reader support built in; unstyled, so the look is ours |
| Charts | **Observable Plot** | Concise, good defaults for bars, dot plots, heatmaps |
| Tidy trees, waffle, custom marks | **D3** (d3-hierarchy, d3-shape, d3-scale) | Full control where Plot doesn't reach |
| Styling | **CSS Modules + CSS custom properties** (design tokens) | Light/dark theming from one token file; no heavy UI kit |
| Routing | **React Router, hash routing** (`/#/simulator`) | Works on GitHub Pages without server rewrites |
| Unit tests | **Vitest** | Model math, data transforms |
| End-to-end and accessibility tests | **Playwright + axe-core** | Clicks through tabs on desktop and phone sizes; flags accessibility errors |
| Lint and format | **ESLint + Prettier** | Consistent code |
| Data prep | **R** (readr, dplyr, jsonlite) | Yune's language; turns cleaned CSVs into the JSON the site loads |
| Hosting | **GitHub Pages**, deployed by **GitHub Actions** on push to `main` | Free, always on |
| Visitor analytics | **Umami Cloud** (free Hobby plan), cookieless script | Visits, referrers, approximate location, custom events; no consent banner needed (see §10a) |

Use the latest stable version of each at setup time and pin them in `package.json` / `renv.lock`.

## 4. Repository and hosting

- **Two repositories:**
  - **Public site repo** `zero-emission-truck-survey` (decided 2026-12-14), served at `https://youngeunbae.github.io/zero-emission-truck-survey/`. Holds the site code, tests, docs and only the aggregated JSON the charts display. Vite `base` set to the repo name.
  - **Private data repo** (e.g. `zev-survey-data`). Holds the cleaned aggregate and model files (02–06), the R export script and the golden-test script. The R script writes JSON into the public repo's `public/data/` and `tests/golden/`.
- **Pick the repo name before sharing links.** Renaming a repo later redirects Git and repo links, but the old GitHub Pages URL stops working.
- Linked from the portfolio site. A custom domain (e.g. a personal domain bought from a registrar) is optional and can be added later; GitHub then redirects the github.io address to it.

Both repos are cloned side by side in one parent folder on Yune's computer, so the R scripts can write into the public repo with a relative path.

```
zero-emission-truck-survey/   (public)
├── README.md              # what it is, screenshots, live link, how to run, how to cite
├── SPEC.md                # this file
├── AGENTS.md              # rules for AI coding agents
├── CLAUDE.md              # one line, "@AGENTS.md", so Claude Code reads the same rules
├── CITATION.cff           # makes GitHub show "Cite this repository"
├── LICENSE                # MIT (code)
├── LICENSE-content.md     # CC BY 4.0 (visualizations and text)
├── docs/design.md         # public-safe copy of the brainstorm (v5; wording, chart choices), reviewed by Yune
├── public/
│   ├── data/              # generated aggregate JSON + data_version.json (CSV hashes)
│   └── og-image.png       # link preview image
├── src/
│   ├── app/               # layout, header, footer, routes, version switch, theme
│   ├── glance/            # "At a glance": context, KPI cards, kpiCards.ts config
│   ├── tabs/              # fleet/, simulator/, policy/, charging/
│   ├── content/           # on-screen text per tab (from docs/design.md)
│   ├── pages/about/       # About page (incl. privacy note)
│   ├── components/        # ChartFrame, DataTable, CompareBy, InfoTip, SteppedSlider,
│   │                      # TidyTree, Waffle, DivergingBar, Dumbbell, ResultBar, ...
│   ├── model/             # utilities, probabilities, charging time (pure TS, no React)
│   ├── data/              # typed loaders, types, selectors
│   ├── analytics/         # thin wrapper around Umami (no-op in dev/tests)
│   ├── versions.ts        # main / single filter / two filters settings
│   └── styles/            # tokens.css (colors, type, spacing), light and dark themes
├── tests/
│   ├── unit/              # Vitest: model, selectors, formatting
│   ├── golden/            # simulator_cases.json (written by the private repo's R script)
│   └── e2e/               # Playwright: flows, accessibility (axe), screenshots
├── scripts/check-privacy.ts    # CI guard: fails on any .csv/.xlsx or respondent-ID pattern
├── .github/workflows/     # ci.yml (checks on every PR), deploy.yml (Pages), pr-preview.yml
├── package.json, package-lock.json, vite.config.ts, tsconfig.json,
├── playwright.config.ts, eslint.config.js, .prettierrc
└── .gitignore             # also ignores *.csv, *.xlsx as a safety net

zev-survey-data/   (private)
├── README.md              # how to regenerate the JSON
├── AGENTS.md, CLAUDE.md   # agent rules for the data repo
├── cleaned_data/          # files 02–06 + README (never copied to the public repo)
│                          # 01_respondent_level_data.csv sits here on Yune's computer only: listed in .gitignore, never committed
├── .gitignore             # includes cleaned_data/01_*.csv and any respondent-level file
├── r/
│   ├── export_data.R      # CSV → ../zero-emission-truck-survey/public/data/*.json, with checks
│   ├── golden_probabilities.R  # → ../zero-emission-truck-survey/tests/golden/
│   └── checks.R           # sample sizes, preset levels, proportions, small cells
├── docs/                  # full brainstorm files and internal notes
└── renv.lock              # pinned R package versions
```

## 5. Data

### 5.1 Pipeline
1. Yune maintains the cleaned CSVs. Files 02–06 are committed to the private data repo. **File 01 (respondent level) stays only on Yune's computer** (decided 2026-12-17): it sits in `cleaned_data/` but is listed in `.gitignore`, so it never reaches GitHub, even privately. A pre-commit check in the private repo blocks it if added by mistake. Yune keeps a backup on secure storage outside GitHub (e.g. an encrypted drive or university storage).
2. `r/export_data.R` reads them and writes JSON to `public/data/`. It **stops with an error** if any check fails:
   - Section sample sizes match `06_sample_sizes.csv` (71 / 54 / 53 / 50 / 17 / 70, with small/large splits).
   - Every preset value in 04e exists as a level in 04d.
   - Tidy-tree proportions equal count / denominator (70, 49, 21).
3. The site loads JSON at runtime with typed loaders in `src/data/`. Total data is well under 200 KB.
4. If the CSVs change, re-run the R script and commit the new JSON to the public repo. (Input fingerprints are not published; Yune decided 2026-12-22 that the site doesn't show a data version.)

### 5.2 Data disclosure (decided 2026-12-14)
**v1 publishes no datasets.** File 01 (respondent level) is **never** made public, in any version. No CSV, respondent row or free-text answer goes into the public repo or the site. The site ships only the aggregated numbers its charts and tables display, plus the model parameters already published in the Choice Experiment paper (04a) and the simulator levels and presets (04d, 04e, 04f).

- Anything the browser loads can be seen by anyone (in developer tools), so the JSON must contain **only what the dashboard displays**, nothing extra.
- The R export builds aggregates per group (all / small / large, and the cross-tabs needed for the two-filter version) and drops respondent IDs, waves and any column a chart doesn't use.
- Fields that the dashboard doesn't need are left out of the JSON even when they come from aggregate files, e.g. 05's `original_id` and the respondent IDs that appear in 06's notes. On-screen sample notes use plain wording ("one partial response") instead of IDs.
- Releasing data later (v2+) is a separate decision, made by Yune after reviewing every column of files 02–06. Only aggregate datasets are candidates. Check the IRB protocol and consent wording first, then consider a citable archive (e.g. Zenodo or OSF). Making data public later is easy; taking it back is not.

### 5.3 Small cells
Any group with n < 5 is listed in the R script's output log for Yune to decide (design §6). This also protects privacy: in a small, known population (port registry fleets), a cross-tab cell of 1–4 fleets can point to a specific company, especially in the two-filter version. Small fleets that run ZEVs (n = 4 in every section, two-filter version): shown in v1, to be revisited by Yune after seeing the full views. Decided so far: HFCET adopters (n = 4) shown; off-site charging shows all fleets together, with "Too few to show" for the small and large groups, and so do two revenue groups in the charging-location breakdown (Yune, 2026-12-22).

## 6. Choice simulator: model behavior

The simulator reproduces the joint MNL from 04a–04c exactly. All math lives in `src/model/` as pure functions with unit tests.

**Inputs**
- Fleet profile: `small_fleet` (and `large_fleet = 1 − small_fleet`), annual revenue (under $15M / $15M or more), `ngv_fleet` (fuels: diesel only / diesel and natural gas), `bet_adopter`, `hfcet_adopter`.
- **Company size is derived, not chosen.** The visitor picks fleet size and annual revenue; the simulator sets `small_org = 1` only when the fleet is small (20 trucks or fewer) **and** revenue is under $15M, otherwise `small_org = 0`, and `large_org = 1 − small_org`. The revenue control appears only for small fleets, since a large fleet is always a large company. Its ⓘ: "Company size is set from your answers. A small company runs 20 trucks or fewer and earns under $15 million a year. Every other fleet counts as a large company. Company size changes how much a nearby off-site station matters." 
- Attribute levels per truck (from 04d, in model units): `pcost`, `ocost` (ratios to diesel), `range` (in 100 miles; 2.0 = 200 mi), `offsite_binary` (0/1), `onsite` (ratio; BET and HFCET only). Variable names follow 04d's `model_variable` column (e.g. `bet_offsite_binary`). CNGT and DT off-site are fixed at 1 and still enter their utilities.
- Fleet fuel segment (non-NGV / NGV) is not a model variable; it selects which unforced utility set and scale parameter apply (table under Golden tests).
- Adopter flags: in the data, all 4 HFCET adopters also run BETs. The profile still allows "hydrogen yes, battery-electric no"; its ⓘ notes that no surveyed fleet had that combination.

A quick Python check on 2026-12-11 reproduced both anchors below from 04a and 04e with these formulas.

**Derived terms (04b)**
```
asc_bet_value   = asc_bet   + asc_bet_shift_adopter   * bet_adopter
asc_hfcet_value = asc_hfcet + asc_hfcet_shift_adopter * hfcet_adopter
b_ocost_value   = b_ocost_small_fleet * small_fleet + b_ocost_large_fleet * large_fleet
b_offsite_value = b_offsite_small_org * small_org   + b_offsite_large_org * large_org
```

**Utilities (04c)**
- ZEV options: `V = asc_value + b_pcost·pcost + b_ocost_value·ocost + b_range·range + b_offsite_value·offsite + b_onsite_<alt>·onsite`
- Diesel and natural gas: same without the on-site term, using `asc_dt` / `asc_cngt`.
- **Required-ZEV choice:** alternatives {BET, HFCET}, no scale factor.
- **Free choice, diesel-only fleet:** {BET, HFCET, DT}, each V multiplied by `mu_unforced_dsl`.
- **Free choice, natural gas fleet:** {BET, HFCET, CNGT, DT}, each V multiplied by `mu_unforced_ng`.
- **Probabilities:** softmax, P_i = exp(V_i) / Σ exp(V_j), computed with the max-subtraction trick for stability.

**Parameters** are read from the generated JSON (from 04a), never typed into code.

**Display-only attributes**: emissions and refueling time do not enter utility (`enters_utility = FALSE`). BET charging time = (1.82 × range_miles + 98.97) / charger_kW × 0.8 hours, with range_miles = range × 100, rounded to the nearest minute under 1 hour and the nearest 10 minutes above (Yune, 2026-12-24), and shown as "about X hr Y min". Unit test: 150 mi gives about 18 min at 1,000 kW and about 6 hr at 50 kW (04d and the survey).

**Weak-evidence tags** (robust p > 0.05 in 04a). The control-to-parameter map lives in one config file:

| Control | Parameter(s) | Tag |
|---|---|---|
| Fuel and maintenance cost | `b_ocost_small_fleet` (p 0.26), `b_ocost_large_fleet` (p 0.14) | Weak evidence |
| Off-site station | `b_offsite_small_org` (p 0.25), `b_offsite_large_org` (p 0.96) | Weak evidence |
| Hydrogen on-site station cost | `b_onsite_hfcet` (p 0.45, positive sign) | Weak evidence, "no clear effect" text |
| Free choice panel, natural gas fleets | `mu_unforced_ng` (p 0.19) | Note in ⓘ only |
| Purchase price, driving range, BET on-site cost | significant | none |

**Displayed numbers**: whole percentages, rounded with the largest-remainder method so each bar adds up to exactly 100%. Shares under 1% show as "<1%".

**Not used in v1**: 04d's `in_alternative_design_range` flag (kept for a possible "expert" view later).

**Controls** (design §3): stepped sliders that snap to the 04d levels; the clear and shaded zones come from `in_tested_range`. Off-site is a Yes/No toggle. Fixed values are grey text. Preset buttons set every level from 04e (including CNGT levels, even while the natural gas column is hidden); any manual change shows "Custom", and re-clicking a preset restores it. The scenario comparison calls the same model functions as the main panels. "What moves the needle" (how much each share changes when one setting moves one step) is not part of Milestone 4; Yune decides after using the simulator (2026-12-26).

**Golden tests (the correctness check).** `r/golden_probabilities.R` computes probabilities in R for a grid of cases and writes `tests/golden/simulator_cases.json`: every preset and every single-control change × every fleet profile (see Coverage below). Fleet profiles: 3 size/revenue combinations (small fleet under $15M, small fleet $15M+, large fleet) × 2 fleet fuel segments × BET adopter yes/no × HFCET adopter yes/no. The fuel segment decides the choice sets, as in the experiment design:

  | Fleet fuel segment | Required-ZEV (forced) choice | Free (unforced) choice |
  |---|---|---|
  | Non-NGV (diesel only) | BET, HFCET (2) | BET, HFCET, DT (3), scaled by `mu_unforced_dsl` |
  | NGV (diesel and natural gas) | BET, HFCET (2) | BET, HFCET, CNGT, DT (4), scaled by `mu_unforced_ng` |

  Each case checks both the forced and the unforced probabilities. R writes probabilities with at least 10 significant digits, and the Vitest suite asserts the TypeScript output matches R to within 1e-6. If 04a, 04c, 04d or 04e change, the golden file is regenerated in the same pull request as the JSON.

  Golden-file rules (added 2026-12-16, updated 2026-12-23):
  - **Independent source.** R evaluates the 04c formula text itself, so the site's TypeScript is checked against Yune's formulas and not a copy of its own code. Optional: cross-check a handful of cases against Apollo's `apollo_prediction()`, which needs the estimation script and model object.
  - **Same parameters as the site.** The golden file stores the 16 parameter values it used, and a test checks that they equal those in `simulator.json`. 04a holds full-precision estimates, which must round to the paper's published 3 decimals.
  - **Deterministic.** No random draws. No input-file hashes (Yune, 2026-12-23); the stored parameter values do that job.
  - **Coverage.** 77 scenarios × all 24 fleet profiles (including fleets that already run ZEVs) = 1,848 cases, both choice types. Scenarios: the 3 presets; Today's market with one control moved, for every level of every control (71); every control at its lowest, middle and highest level together (3; with an even number of levels, "middle" is the upper of the two). Invalid combinations (large fleet with small company) are not generated.
  - **Format.** Lists of parameters, scenarios (id, description, all levels in model units) and profiles (id, description, model variables), then one record per case: case id, scenario id, profile id, and forced and unforced probabilities.
  - **Reviewed by Yune** before first use, since it is the reference everything else is tested against. Known anchors from the design file:
- Today's market, small diesel fleet, no ZEVs: free choice BET 3.2%, HFCET 1.3%, diesel 95.5%; required choice BET 66.7%, HFCET 33.3%.
- Same for a large fleet: free-choice ZEV share about 6%; required choice 74% / 26%.

**Performance**: recompute on every slider step within one animation frame (the math is microseconds; no debouncing needed).

## 7. Screens

Wording, chart titles, ⓘ text and captions: take them verbatim from `docs/design.md`.

**Global**
- Header: title, subtitle, About link, theme toggle.
- Tab strip (Radix Tabs; scrollable on mobile). Each tab has a URL (`/#/fleet`, `/#/simulator`, `/#/policy`, `/#/charging`, `/#/about`) so links can be shared.

**"At a glance" summary (decided 2026-12-14; design §1, §8)** sits between the header and the tab strip, on every tab.
- **Contents, in order:** the context paragraph (design §8, with "How this study was done →"), then the KPI cards.
- **Expanded** on a first visit to the site root (`/`).
- **Folds** to a one-line strip ("At a glance ▾ · 71 California drayage fleets, surveyed 2023–2024") when the visitor opens a tab, clicks a KPI card, or scrolls past it. Clicking the strip expands it again. Deep links to a tab (e.g. `/#/simulator`) open with it folded.
- The tab strip is sticky at the top once the summary scrolls away.
- Compare-by does not apply to the summary; each card shows its own n.
- **KPI cards** are defined in one config file (`src/glance/kpiCards.ts`: id, value source, label, subtitle, n, target tab, order), so adding, removing or reordering cards is a config edit. Layout adapts to the count: desktop up to 4 per row, tablet 2–3 per row, phone 2 per row with the first 4 shown and "Show all" for the rest. Clicking a card folds the summary and opens its tab.
- Under each tab title: source line and section n badge ("Based on 53 fleets still considering zero-emission trucks").
- Compare-by control (top right on desktop, sticky bar on mobile). Hidden on the simulator, where it shows the line from design §3 instead.
- Footer: © 2026 Youngeun Bae; visualizations CC BY 4.0; code MIT; how to cite; version switcher.

**Every chart is wrapped in `ChartFrame`**, which provides: takeaway title, plain subtitle, n and footnotes, "View data table" (an accessible HTML table of the same numbers), "Download PNG", optional "Chart style" toggle, optional "From the paper" link, and tooltips in the form "43% (30 of 70)".

| Tab | Content | Design ref |
|---|---|---|
| Fleet overview | Fleet size, fuels used, operation type and revenue, "Who answered what" funnel; ⓘ definitions | §2 |
| Choice simulator | Fleet profile; preset buttons; attribute grid (accordion per truck on mobile); free choice and required-ZEV result bars (sticky on mobile); scenario comparison small multiples; "Where these values come from" ⓘ; "Limitations and interpretation" ⓘ; "Show the math" drawer with utilities, the joint model's parameter table (classical and robust t) and a link to the paper for the other Table 5 models | §3, App. A–B |
| Policy & technologies | Repeal banner; awareness (stacked bar / waffle); planned response with bracket; policy themes (grouped bars / tidy tree); knowledge (diverging / stacked); BET vs HFCET ratings (dumbbell / hexagon) with item drill-down; barrier themes | §4, §10, §11 |
| Charging behavior | Charging location with "Break down by"; station access (with "Too few to show"); acceptable charging time with reference line; time-of-day heatmap | §5 |
| About | Purpose, how the study was done, who answered, policy note, model description, publications, how to cite, license and disclaimer | §8 |

## 8. Design system

- **Tokens** in `src/styles/tokens.css`, with light and dark values: truck colors and fleet-size colors (validated 2026-12-14 with the dataviz palette validator for colorblind separation and 3:1 contrast):

  | Role | Light | Dark |
  |---|---|---|
  | Battery-electric | blue `#257de0` | `#338ced` |
  | Hydrogen | teal `#00b894` | `#00a888` |
  | Natural gas | amber `#f2a600` | `#d28e05` |
  | Diesel | dark grey `#5c5c5c` | light grey `#d6d6d6` |
  | Small fleets | moray-eel olive green `#4f7d2a` | `#7cad45` |
  | Large fleets | raspberry `#e24d8b` | `#e8609c` |

  Rule: a chart colors by truck type **or** by fleet size, never both. When compare-by is on, bars take the fleet-size colors and truck types become axis labels. Plus a 7-step colorblind-safe diverging Likert palette (no red/green), a single-hue ramp for ordered categories, grey for "Decline to state" and shaded slider zones.
- Every color pair must pass contrast checks in both themes (text 4.5:1, chart marks against background 3:1).
- Never rely on color alone: direct labels, values on bars, patterns where needed.
- One type scale and spacing scale; system font stack or one self-hosted font.

## 9. Accessibility (target: WCAG 2.2 AA)

- All controls work with keyboard only, with a visible focus ring. Slider readouts are text ("Purchase price: 150% of diesel, inside the tested range") and announced by screen readers.
- Tidy-tree nodes are focusable and navigable with arrow keys; each tree has a data-table alternative.
- Every chart has a text title, a summary, and the "View data table" alternative.
- Respects `prefers-reduced-motion` and `prefers-color-scheme`.
- Playwright + axe runs on every tab in both themes and fails CI on any serious or critical issue.
- WCAG 2.2 points that matter most here: focus never hidden behind the sticky tab strip or result bars; sliders usable without dragging (keys, tap a step, − / +); targets ≥ 44 px (stricter than the 24 px minimum); content reflows without horizontal scrolling at 320 px and 200% zoom; tooltips dismissible with Esc; simulator result changes announced politely to screen readers.

## 10. Performance and compatibility

**Speed targets** (measured with Lighthouse, mobile settings)
- Lighthouse ≥ 90 for Performance, Accessibility, Best Practices and SEO on the site root and on each tab.
- Largest Contentful Paint < 2.5 s, Cumulative Layout Shift < 0.1 (charts reserve their space before data loads), Interaction to Next Paint < 200 ms (slider drags must feel instant).
- JavaScript ≤ 250 KB gzipped on first load. Each tab's code and data load on demand; the "At a glance" data is preloaded. Fonts self-hosted (or system fonts) with `font-display: swap`.

**Devices and browsers (v1 support matrix)**

| Device | Browsers | Widths to check |
|---|---|---|
| Phone | Safari on iOS, Chrome on Android | 360, 390 px, portrait and landscape |
| Tablet | Safari on iPad, Chrome on Android tablet | 768, 1024 px |
| Laptop / desktop | Chrome, Edge, Firefox (Windows and Mac), Safari (Mac) | 1280, 1440, 1920 px |

Latest two major versions of each browser. Touch targets at least 44 × 44 px on touch screens; no feature relies on hover alone (tooltips also open on tap and on keyboard focus).

**Other**
- Hash routing means Umami doesn't see tab changes by itself, so the analytics wrapper sends a page view on each route change.
- Open Graph image and description, so the link previews well on LinkedIn, Slack and email.
- No console errors or warnings in production.

## 10a. Visitor analytics (decided 2026-12-14)

- **Tool:** Umami Cloud, Hobby plan (free; 6 months of history). One `<script defer>` tag in `index.html`, loaded only in the production build, never in dev or tests. The website ID is a build-time environment variable.
- **Collected (cookieless, aggregate only):** page views per tab route, daily unique visitors, referrer, country / region / city (from IP, which Umami does not store), device type, browser, language.
- **Custom events** (via `umami.track`), kept to a short list: `kpi_card_click` (card id), `tab_open` (tab), `preset_select` (scenario), `slider_change` (attribute, throttled to once per attribute per visit), `chart_style_toggle`, `compare_by_on`, `data_table_open`, `png_download`, `citation_copy`, `show_math_open`, `version_switch`. Event data never includes free text.
- **Not collected:** cookies, cross-day visitor IDs, session recordings, heatmaps, reverse-IP company lookup.
- **Privacy note** on the About page and linked in the footer: "This site counts visits with Umami, a privacy-friendly tool that uses no cookies and stores no personal data. We see totals such as page views, referring sites and approximate location (country, region, city)."
- Respects Do Not Track (Umami's `data-do-not-track="true"`).
- The site must work normally when the script is blocked by an ad blocker.

## 11. Testing, CI and definition of done

**Workflow**
- `main` is protected: changes arrive only through pull requests (PRs) with green CI and Yune's approval. AI agents work on branches and open PRs; Yune reviews and merges.
- Every PR gets a **preview site** (e.g. `.../zero-emission-truck-survey/pr-preview/pr-12/`), so Yune can open the change on a phone or laptop before merging. Merging to `main` deploys the live site.

**CI on every pull request** (GitHub Actions; all must pass)
1. Type check (TypeScript), lint (ESLint) and format check (Prettier).
2. Unit tests (Vitest), including the golden simulator tests and the charging-time test.
3. Privacy guard: no `.csv`/`.xlsx` files and no respondent-ID patterns in the repo or the built site; JSON contains only allowed fields.
4. Production build, then end-to-end tests (Playwright) in **three browser engines**: Chromium (Chrome, Edge), Firefox and WebKit (Safari's engine), each at phone, tablet and desktop sizes.
5. Accessibility scan (axe) on every tab, both themes; fails on serious or critical issues.
6. Screenshot comparison of key views (At a glance, simulator, one tidy tree) at phone and desktop sizes; intended changes are approved by updating the reference images in the PR.
7. Lighthouse CI on the root and each tab with the §10 budgets.

**What automation can't fully cover** (Yune, before each milestone is closed, about 10 minutes): open the PR preview on your own iPhone/Android phone and a laptop, try the main interactions, and check that it reads well. Playwright's WebKit is close to Safari but not identical, so a real iPhone check matters. Optional later: a free open-source plan on a real-device cloud service (e.g. BrowserStack) for wider coverage.

**A feature is done when**
- It matches this spec and the wording in `docs/design.md`.
- Its numbers are covered by a test (unit test for transforms, golden test for the simulator).
- It passes CI in all three engines at phone, tablet and desktop sizes, in light and dark mode, and works with keyboard only.
- Its data table, ⓘ text and analytics event (if any) are in place.
- README or docs are updated if behavior changed.
- Yune has checked the PR preview on a real phone and approved the PR.

**Build order (milestones)**
1. **Scaffold**: both repos, Vite + React + TS, tokens, layout, tabs, routing, CI, PR previews and Pages deploy of an empty shell, privacy guard.
2. **Data**: R export script with checks (private repo); typed loaders; aggregate JSON committed to the public repo.
3. **Model**: `src/model/` + golden tests passing (before any simulator UI).
4. **Simulator UI**: fleet profile, presets, stepped sliders with zones, result bars, scenario comparison, "Show the math".
5. **At a glance** summary (context, KPI cards, fold behavior) and **Fleet overview** tab.
6. **Policy & technologies**, including tidy trees and chart-style toggles.
7. **Charging behavior.**
8. **About, footer, citation (`CITATION.cff`), Open Graph, Umami analytics and privacy note.**
9. **Versions**: single-filter and two-filter routes.
10. **Polish and v1 release**: real-device check, accessibility and performance pass, README with screenshots, `v1.0.0` release tag, link from the portfolio site.

## 12. Open questions for Yune

Resolved 2026-12-14: data disclosure (§5.2), second filter = ZEV adoption (small ZEV adopters shown in v1), repository name, footer and citation name "Youngeun Bae", analytics (Umami).

Still open:
1. **Parent counts for tidy-tree trunks**: Yune provides them in the final stage.
2. **Small-cell review**: revisit small-fleet ZEV adopters (n = 4) after seeing the full views; any new group under 5 found during the build goes to Yune.
3. **v2 inputs**: aggregate files for Charging Figs. 5 and 7 tidy trees.
