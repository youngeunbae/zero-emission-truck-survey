# Design: wording, charts and on-screen text

_Who's Ready for Zero-Emission Trucks?_

This file holds the dashboard's wording, chart choices and on-screen text. [SPEC.md](../SPEC.md) says what to build and how. Where the two disagree, this file wins on wording, and SPEC.md wins on structure and behavior.

**How to read this file.** Text in quotes ("…") appears on the dashboard word for word. Everything else is a note for building it. Numbers in quotes show the expected result; the site reads them from the data files and never types them into text.

---

## 1. "At a glance" summary and KPI cards

**Where it sits.** Between the header and the tab strip, on every tab:

- Contents, in order: the context paragraph (section 8), then the KPI cards.
- Expanded on a first visit to the site's home page.
- Folds to a one-line strip, "At a glance ▾ · 71 California drayage fleets, surveyed 2023–2024", when the visitor opens a tab, clicks a card or scrolls past it. Clicking the strip opens it again. Links straight to a tab open with it folded.
- Compare-by doesn't apply here; each card shows its own n.

**KPI cards.** Each card shows one number, a short label, a one-line subtitle and its own n. Clicking a card folds the summary and opens the tab that explains it. Cards are defined in one config file, so adding, removing or reordering them is a small edit. Layout: up to 4 per row on desktop, 2–3 on tablet, 2 on phone with the first 4 shown and "Show all" for the rest. The flow runs from who the fleets are, to where they stand, to what they think, to how they'd respond.

| #   | Card number   | Label                                                              | Subtitle                                                                                                                             | n         | Opens                 |
| --- | ------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | --------- | --------------------- |
| 1   | **71**        | "fleets surveyed"                                                  | "Out of about 3,200 drayage trucking companies on the Ports of Los Angeles and Long Beach registries"                                | 71        | About (Who answered)  |
| 2   | **70% / 30%** | "small / large fleets"                                             | "Small = 20 trucks or fewer. Similar to California's drayage industry, where about 70% of fleets are small."                         | 71        | Fleet overview        |
| 3   | **15%**       | "already run zero-emission trucks"                                 | "11 fleets run battery-electric trucks; 4 of them also run hydrogen trucks"                                                          | 71        | Fleet overview        |
| 4   | **3.4 · 3.2** | "overall view of battery-electric · hydrogen trucks"               | "Out of 7, where 4 is neutral. Highest: environmental benefits (4.9 · 4.8). Lowest: cost and charging/refueling access (about 2.5)." | 70        | Policy & technologies |
| 5   | **Top 3**     | "barriers fleets named"                                            | "1. Charging/refueling infrastructure (31%) · 2. Procurement costs, buying or leasing (21%) · 3. Limited driving range (14%)"        | 70        | Policy & technologies |
| 6   | **43%**       | "planned to delay buying zero-emission trucks as long as possible" | "Under the 2024 zero-emission truck mandate, at the time of the survey"                                                              | 70        | Policy & technologies |
| 7   | **68%**       | "would charge mostly at their own site"                            | "Among fleets still considering zero-emission trucks"                                                                                | 53        | Charging behavior     |
| 8   | **4%**        | "would choose a zero-emission truck when diesel is an option"      | "If one were required: 67% battery-electric, 33% hydrogen. Simulator estimate for a small diesel fleet in today's market."           | model, 54 | Choice simulator      |

Notes:

- **Card 3:** all 4 hydrogen adopters also run battery-electric trucks.
- **Card 4** uses the mean of the six dimension means per technology (BET 3.37, HFCET 3.246). The highest and lowest lines come from the dimension means: environmental 4.89 / 4.79; BET lowest charging access 2.52, HFCET lowest cost 2.40.
- **Card 5:** all three are child themes in `tidy_zev.json`: charging/refueling infrastructure 22 of 70, procurement costs 15, limited driving range 10. "Unprofitable business models" is also 10 (14%), tied with range; the card shows range. Optional ⓘ: "Fleets could name more than one barrier."
- **Card 5 wording:** "Procurement" covers all ways of acquiring a truck, including leasing, so the label says "buying or leasing".
- **Card 8** uses the Today's market preset with a small diesel fleet (revenue under $15M) that runs no zero-emission trucks: free choice BET 3.2%, HFCET 1.3%, diesel 95.5%; required choice BET 66.7%, HFCET 33.3%. The result bars round to whole percentages that add up to 100% (BET 3%, HFCET 1%, diesel 96%), so the card shows **4%** (100% − 96%) to match what visitors see in the simulator. Its ⓘ says: "This estimate depends on the fleet profile and the scenario. Some 'today' values are the best available estimates, and hydrogen operating cost is outside the range the survey tested." For reference, a large fleet gets 6% (bars 5% / 1% / 94%) and 74% / 26%.
- **Recruitment rates** (108 agreed, 3.4%; 71 completed, 2.2%) appear in the "Who answered" funnel and on the About page, not on a card.

---

## 2. Fleet overview tab (all 71 fleets)

- **Tab name:** "Fleet overview" (the first tab; the summary above the tabs is "At a glance").
- **Sample:** every chart in this tab uses all 71 fleets.
- **Compare-by:** off until the user picks it.

**Charts**

1. **Fleet size** · `fleet_size_bin`: horizontal bars from 1 truck to 100+, with the small (1–20) and large (21+) groups shaded differently.
2. **Fuels used** · `fuels`: horizontal bars for battery-electric, hydrogen, CNG, LNG and diesel only, because fleets can use several fuels. The biodiesel or renewable diesel fleets appear in the ⓘ below, and `zev` feeds KPI card 3.
3. **Operation type and revenue** · `operation_type`, `annual_revenue_bin`, with "Decline to state" in grey at the end.
4. **Who answered what** · funnel from `sample_sizes.json`: ~3,200 registry contacts → 108 agreed → 71 completed → 70 answered the ZEV perception and policy questions → 54 did the truck-choice tasks → 53 answered the charging questions.

**ⓘ definitions** (one icon next to the relevant chart or label):

- "**Small fleet:** 20 or fewer heavy-duty trucks. **Large fleet:** more than 20."
- "**Drayage:** short trips moving containers between ports and nearby warehouses or rail yards."
- "**Zero-emission truck adopter:** already runs at least one battery-electric or hydrogen fuel cell truck."
- "**Biodiesel or renewable diesel:** 10 fleets use these lower-carbon diesel fuels. They are counted as neither diesel-only nor alternative-fuel adopters."
- "**Short-haul:** trucks that travel less than 200 miles a day. **Long-haul:** all others."
- "**Natural gas fleet:** runs at least one compressed or liquefied natural gas truck."

---

## 3. Choice simulator tab

**Title and framing**

- Title: "Truck choice simulator"
- Subtitle: "See how truck prices, running costs, driving range and charging or refueling access could change which trucks fleets choose."
- Source line: "Source: Bae et al. (2025), Choice Experiment paper."

**How-to text** (one line under the subtitle): "Choose a fleet profile and a scenario, or move the sliders. The results update as you go."

**Default view:** Today's market, for a small fleet with revenue under $15M that runs diesel trucks only and no zero-emission trucks.

**Layout**

```
[Fleet profile]
[Scenario buttons: Today's market | Enhanced policy support | Next-generation ZEVs]   (shows "Custom" after any slider change)
[Attribute grid: rows = attributes; columns = Battery-electric | Hydrogen | (CNG) | Diesel]
[Free choice]                    [If a zero-emission truck were required]
[Scenario comparison: the three scenarios side by side for the current fleet profile (always on)]
```

**Scenario sources.** An ⓘ next to the scenario buttons, titled "Where these values come from", lists each scenario value with its source (from `simulator.json`). Values without a source show "Scenario assumption".

**Small labels.** Section headings: "Fleet profile", "Scenario", "Truck settings". First column of the grid: "Setting". Under the source line: "Based on 54 fleets that did the truck-choice tasks." (n from `sample_sizes.json`).

**Fleet profile** (labels as shown on screen)

- "Fleet size": Small (20 trucks or fewer) / Large (more than 20)
- "Annual revenue": Under $15M / $15M or more. Shown only when a small fleet is selected. Company size is derived, not chosen: a small company runs 20 trucks or fewer **and** earns under $15M; every other fleet counts as large. ⓘ: "Company size is set from your answers. A small company runs 20 trucks or fewer and earns under $15 million a year. Every other fleet counts as a large company. Company size changes how much a nearby off-site station matters."
- "Fuels the fleet uses now": Diesel only / Diesel and natural gas. **The CNG column appears in the grid and in the free-choice results only when "Diesel and natural gas" is selected.** Why CNG: in the choice experiment, compressed natural gas was the natural gas option shown to natural gas adopters (CNG or LNG), because the 2018–2019 interviews found that these fleets tended to continue with CNG only. ⓘ next to the CNG column: "In the survey, fleets that already ran natural gas trucks (compressed or liquefied) were offered a compressed natural gas (CNG) truck."
- "Already runs battery-electric trucks?" Yes / No
- "Already runs hydrogen trucks?" Yes / No

**Attribute grid** (levels from `simulator.json`; labels as shown on screen)

| Row label                                                           | Battery-electric                  | Hydrogen          | CNG                                        | Diesel         |
| ------------------------------------------------------------------- | --------------------------------- | ----------------- | ------------------------------------------ | -------------- |
| "Purchase price (compared with diesel, after incentives)"           | slider 50–200%                    | slider 50–200%    | slider 80–130%                             | 100% (fixed)   |
| "Fuel and maintenance cost (compared with diesel)"                  | slider 50–100%                    | slider 80–400%    | slider 70–100%                             | 100% (fixed)   |
| "Driving range on a full charge or tank"                            | slider 150–500 mi                 | slider 300–700 mi | 700 mi (fixed)                             | 700 mi (fixed) |
| "Off-site charging or fueling station within 20 minutes"            | Yes / No                          | Yes / No          | Yes (fixed)                                | Yes (fixed)    |
| "Share of on-site station cost the fleet pays (after incentives)" ⓘ | slider 20–100%                    | slider 20–100%    | —                                          | —              |
| "Emissions (compared with diesel)"                                  | 0% (fixed)                        | 0% (fixed)        | 25% (fixed)                                | 100% (fixed)   |
| "Charging or refueling time"                                        | calculated from range and charger | 10 min (fixed)    | 10 min fast-fill, 5–9 hr slow-fill (fixed) | 5 min (fixed)  |

- Fixed values show as grey text.
- **On-site station cost ⓘ:**
  > "Fleets saw this note in the survey:
  >
  > The total costs for constructing the infrastructure include both the purchase and installation of fueling/charging equipment. Such construction costs vary depending on a scale of the facilities (e.g., the number of chargers or filling hoses). Approximate average costs are as follows:
  >
  > - For BETs: 1) $80,000 per 50 kW charger; 2) $160,000 per 150 kW charger; 3) $250,000 per 350 kW charger; and 4) $480,000 per 1 MW charger.
  > - For HFCETs: $2M for a fast-fill station."
- **Two slider zones.** Clear = "Tested in the survey"; shaded = "Outside tested range". A small legend above the grid shows both zones, with an ⓘ next to it: "Clear parts of each slider show the levels fleets saw in the survey. Results in the shaded parts are less certain."
- **Battery-electric charging time** recalculates from range, with a charger selector: "Charger: 50 / 150 / 350 / 1,000 kW". Example readout: "200 miles · about 2 hr 30 min on a 150 kW charger".
- **Significance markers.** Controls tied to terms with robust p > 0.05 get a small "Weak evidence" tag and ⓘ (Appendix B). For example:
  - Hydrogen on-site station cost: "In the survey data, this setting has no clear effect on choices."
  - Off-site station: "This mattered mainly for small companies, and even there the evidence is weak."
  - Fuel and maintenance cost: "In the survey data, the effect of this setting is not statistically clear for either small or large fleets (p = 0.26 and 0.14), though the evidence is somewhat stronger for large fleets." The p-values are the robust ones, read from `robust_p`.

**Results: two equal panels, free choice first**

1. **Free choice.** Title for diesel-only fleets: "Free choice: zero-emission or diesel". Title for fleets that run diesel and natural gas: "Free choice: zero-emission, diesel or CNG". One 100% bar (battery-electric / hydrogen / diesel / CNG), with large % labels. Percentages are whole numbers that add up to exactly 100%; shares under 1% show as "<1%".
2. **"If a zero-emission truck were required"**: one 100% bar (battery-electric / hydrogen), the same size as the first. Note under it:
   > "This shows which zero-emission truck fleets would pick if they had to buy one. In reality, if zero-emission trucks were not yet competitive on price or technology, many fleets might respond in other ways, such as delaying truck purchases as long as possible. See the Policy & technologies tab for how fleets planned to respond to the 2024 mandate."
3. **Small result bars that stay in view:** a compact copy of both bars, titled "Free choice" and "If required", sits above the grid and stays under the tab strip while the visitor moves the sliders. Not on very short screens (a phone on its side).
4. **Scenario comparison (always on):** small multiples of the three scenarios for the current fleet profile, so the change from today to policy support to next-generation trucks is visible at a glance.

**Caption under the results:** "Shows how likely fleets like those in the survey would be to choose each truck under the conditions you set. Useful for comparing scenarios, not for predicting future sales."

**ⓘ "Limitations and interpretation"** (next to the results; full text in Appendix A, ending with a link to the Choice Experiment paper). The caption above stays as the one-line plain summary.

**"Show the math" drawer**

- Utility functions and the joint model's parameter table, with both classical and robust t columns, and this sentence: "Robust standard errors account for each fleet answering 12 choices; significance markers use robust t." Markers in the table are therefore worked out from `robust_p`; the `stars` field holds the paper's stars, which follow classical t, and is not shown.
- Only the joint model is shown, because it is the model the simulator uses. Under the table: "The Choice Experiment paper (Table 5) also reports separate models for the required choice and the free choice.", with a link to the paper.
- The compare-by selector doesn't apply to this tab, because the fleet profile does that job. Where the selector normally sits, show: "Use the fleet profile above to compare fleet types."

---

## 4. Policy & technologies tab (n = 70: 49 small / 21 large)

- Title: "Views on zero-emission trucks and policy"
- Source line: "Source: Bae et al. (2025), Small/Large Fleet Perceptions paper."
- **Banner:** "This survey mainly ran from December 2023 to April 2024, when California's zero-emission requirements for drayage fleets were taking effect. Those requirements were repealed in 2026. Results describe fleet views at the time of the survey."

**Policy charts**

1. **"How aware were fleets of the 2024 mandate?"** · `policy_awareness`. Stacked bar or waffle (section 10).
2. **"How did fleets plan to respond?"** · `policy_response`, ordered from "Already bought zero-emission trucks" → "Preparing to buy" → "Delay as long as possible" → "Keep only non-zero-emission trucks" → "Move to another state" → "Leave the drayage business" → "Not decided". Cool colors on the toward-ZEV end, warm on the away end. Bracket on "Keep only non-zero-emission trucks", "Move to another state" and "Leave the drayage business": "These 17 fleets did not take part in the truck-choice tasks."
3. **"What fleets said about the policy"** · `tidy_policy.json`. Grouped bars or tidy tree (sections 10–11). Note: "Fleets could give more than one answer, so percentages don't add up to 100%."

**Technology charts** (numbering continues)

4. **"How much do fleets feel they know?"** · `zev_perceptions.json`. Diverging or stacked bars (section 10). Footnote: "n = 69. One early pilot respondent was not asked this question."
5. **"How fleets rate battery-electric and hydrogen trucks"** · the six dimension means. Dumbbell (default) or hexagon (section 10), with a dashed line at "4 = neutral".
6. **Item details:** clicking a dimension shows its 2–3 survey statements as diverging bars, with the full statement on hover. Statements keep their original survey wording. Reversed items are tagged: "Score reversed so that higher always means more favorable."
7. **"Barriers fleets named"** · `tidy_zev.json`, using the same component as #3.

**Plain labels for the six dimensions:** "Acceptable costs", "Environmental benefits", "Fit with operations", "Charging or refueling access", "Truck reliability", "Fuel supply stability".

---

## 5. Charging behavior tab (n = 53: 35 small / 18 large)

- Title: "Where and when fleets would charge battery-electric trucks"
- Source line: "Source: Bae et al. (2025), Charging Infrastructure paper."
- Header note: "These questions were asked only of fleets still considering zero-emission trucks."

1. **"Where would fleets charge?"** · `location`, as a 100% stacked bar. Includes a "Break down by" selector (fleet size, revenue). Revenue groups with too few fleets show "Too few to show".
2. **"Who should have access to the station?"** · `access_onsite` (n = 50) and `access_offsite` (n = 17).
3. **"Longest acceptable charging time"** · `duration_onsite` vs `duration_offsite`. Reference line: "A typical battery-electric truck today (200 miles) takes about 2.5 hours on a 150 kW charger."
4. **"Preferred time of day"** · `time_of_day_onsite` and `time_of_day_offsite`, as a heatmap (rows: at own site / elsewhere; columns: overnight, before operations, between shifts, on the route, anytime). The own-site question had no "on the route" option, so that cell is blank, not 0%.

**Off-site results show all fleets together.** In charts 2–4, the small and large groups show "Too few to show" for off-site charging.

---

## 6. Compare-by and showing n

- **Compare-by = fleet size** (`small_fleet`). It is off until the user picks it.
- **Dashboard versions.** One site with three versions, linked from a "Dashboard version" switcher in the footer:
  - _Main:_ compare-by fleet size (the design in this file).
  - _Single filter:_ one filter that narrows every chart (All / Small / Large).
  - _Two filters:_ fleet size × zero-emission truck adoption (`adopter_zev`: already runs zero-emission trucks or not).
- **Group n's** (from `sample_sizes.json`):

| Section                          | All | Small | Large |
| -------------------------------- | --- | ----- | ----- |
| Fleet overview                   | 71  | 50    | 21    |
| Policy, perceptions, qualitative | 70  | 49    | 21    |
| Charging                         | 53  | 35    | 18    |
| Charging, own-site follow-ups    | 50  | 33    | 17    |
| Charging, off-site follow-ups    | 17  | 13    | 4     |

- **Section badge** under each tab title, e.g. "Based on 53 fleets still considering zero-emission trucks."
- **Footnotes** where n differs from the section (knowledge n = 69; off-site n = 17). Use plain wording, never respondent IDs (e.g. "one partial response", "one early pilot respondent").
- **Skip-logic ⓘ:** "Blank answers mean the question didn't apply (it was skipped by design), the response was partial, or the question wasn't asked in the early pilot."
- **Small groups:** Yune decides case by case, with no blanket cutoff; decisions so far are in SPEC §5.3. Suppressed groups show "Too few to show" (see section 5). Any other group under 5 that comes up during the build is listed in the pull request for Yune to decide.
- **Tooltips** show percent and count, e.g. "43% (30 of 70)".

---

## 7. Wording guide

- **Policy:** use past tense and dates ("were aware", "planned to"). Say "the 2024 mandate" or "California's zero-emission requirements for drayage fleets" rather than "ACF" in on-screen text. Spell out ACF once on the About page.
- **Trucks:** spell out on first use in each tab ("battery-electric trucks (BET)"), then short forms are fine. Charts use the full names where space allows.
- **Avoid jargon on screen:** "utility", "ASC", "MNL" and "robust t" belong only in the "Show the math" drawer.
- **Chart titles state the takeaway** where it's clear, e.g. "Most small fleets planned to delay buying zero-emission trucks."
- **Numbers:** whole percentages on screen; one decimal for scores out of 7.
- **No "we" or "our".** Visitors may not know who "we" are, so on-screen text says "the survey" and "the survey data". The author is named once, in About.

---

## 8. Context and About

**Context** (top of the "At a glance" summary):

> "Between 2023 and 2024, 71 California drayage fleet operators answered a survey about zero-emission trucks under a range of policy and technology conditions, including a purchase requirement. The survey builds on fleet operator interviews that began in 2018, and its results are published in three 2025 papers. [How this study was done →]"

**About** (link in the top-right header, repeated in the footer; opens a page or side panel):

1. **Purpose:** why the study was done. Ends with: "The survey was conducted at the Institute of Transportation Studies, University of California, Irvine. The author built this dashboard independently as a personal project."
2. **How the study was done:** interviews (2018–2019; design began in 2017) → questionnaire design → pilot (July 2023, 12 fleets) → main survey (December 2023 – April 2024, 59 fleets, English and Spanish), including the choice experiment's dual response design (choose between zero-emission trucks, then choose again with diesel or natural gas as an option).
3. **Who answered:** about 3,200 registry contacts → 108 agreed (3.4%) → 71 completed (2.2%). "The pilot survey invited a stratified random sample of companies, and the main survey invited every remaining company on the registries (a census approach)." Includes the sample-size table from section 6.
4. **Policy note:** "California's zero-emission requirements for drayage fleets (part of the Advanced Clean Fleets rule) applied at the time of the survey and were repealed in 2026. Results describe fleet views in 2023–2024."
5. **Truck-choice model:** one paragraph from Appendix A, plus: "The simulator covers one part of a broader framework for estimating truck demand (Bae, 2021). Forecasting sales would also need models of fleet turnover and vehicle supply, and calibration to market data."
6. **Related publications:** the three 2025 papers; earlier work (Bae et al. 2022 TRD, 2023 TRR, 2024 Transport Policy); dissertation (2021).
7. **How to cite** the dashboard and each paper.
8. **License and disclaimer:** © 2026 Youngeun Bae; visualizations CC BY 4.0; code MIT; for research and informational purposes only.
9. **Privacy note:** the site uses Umami, a cookieless analytics tool that counts visits without identifying visitors.

**Site address:** youngeunbae.github.io/zero-emission-truck-survey. **Footer:** © 2026 Youngeun Bae; visualizations CC BY 4.0; code MIT; how to cite; dashboard version switcher.

---

## 9. Design system

**Colors**

- **Trucks** (light / dark theme): battery-electric blue `#257de0` / `#338ced`; hydrogen teal `#00b894` / `#00a888`; natural gas amber `#f2a600` / `#d28e05`; diesel dark grey `#5c5c5c` / light grey `#d6d6d6`.
- **Fleet size:** small olive green `#4f7d2a` / `#7cad45`; large raspberry `#e24d8b` / `#e8609c`.
- **Rule:** a chart colors by truck type **or** by fleet size, never both. With compare-by on, bars take the fleet-size colors and truck types become axis labels.
- Colors were checked for colorblind separation and 3:1 contrast in both themes (SPEC §8).
- Likert: a 7-step colorblind-safe diverging palette (e.g. brown → grey → teal). No red/green.
- Ordered categories (charging time, fleet size): a single-hue ramp.
- Grey for "Decline to state", "No preference", "Not decided" and shaded slider zones.

**Likert displays:** diverging bars centered on Neutral, "% disagree" on the left and "% agree" on the right; scale ends labeled in words.

**Accessibility**

- Don't rely on color alone: use direct labels, patterns and text values.
- Every chart gets a takeaway title plus a plain subtitle.
- Sliders are keyboard-operable with visible focus and text readouts, e.g. "Purchase price: 150% of diesel, inside the tested range".
- A "View data table" link under each chart.

**Mobile**

- Tabs become a scrollable strip; KPI cards go two per row.
- Simulator: one accordion per truck, with the two result bars sticky at the top (free choice first).
- Use horizontal bars. Tidy trees open collapsed to the parent level.

**Other touches:** "Download PNG" and "Copy citation" per section, a "From the paper" link under charts that mirror a published figure, and light and dark mode.

---

## 10. Chart-type options

Build both options behind a small "Chart style" toggle, defaulting to the recommended one, then choose after seeing them with real data.

| View                                 | Option A                | Option B                          | Default      |
| ------------------------------------ | ----------------------- | --------------------------------- | ------------ |
| Policy awareness (49 / 19 / 2)       | 100% stacked bar        | Waffle (1 square = 1 fleet)       | Stacked bar  |
| Policy and barrier themes            | Grouped horizontal bars | Tidy tree with bars at the leaves | Grouped bars |
| Self-assessed knowledge              | Diverging bars          | 100% stacked bars                 | Diverging    |
| Battery-electric vs hydrogen ratings | Dumbbell dot plot       | Hexagon (radar)                   | Dumbbell     |

- _Awareness:_ stacked bars compare groups precisely; the waffle makes the 70 fleets tangible and keeps the 2 unaware fleets visible.
- _Themes:_ bars make lengths easy to compare; the tree shows the coding hierarchy and matches the paper (Figs. 6–7). Label either: "Fleets could give more than one answer, so percentages don't add up to 100%."
- _Knowledge:_ diverging bars make the battery-electric vs hydrogen contrast stand out (agree vs disagree: battery-electric 44 vs 17; hydrogen 27 vs 28).
- _Ratings:_ battery-electric and hydrogen means are within 0.31 points on every dimension, while dimensions differ a lot (environmental ≈ 4.9 vs access ≈ 2.5). The dumbbell shows that; two near-identical hexagons overlap. If the hexagon is kept, fix the axis order, add a ring at 4, and show one comparison at a time.

---

## 11. Tidy-tree features

**1) Thicker branches for frequent themes (v1)**

- Drawn in D3 (`stroke-width` from count), with a one-line legend ("Thicker = more fleets mentioned it").
- **In v1:** branch thickness from child counts. Responses are multi-coded, so parent counts aren't known from the data. Yune will provide distinct-fleet parent counts later, and trunk thickness by those counts is applied in the final stage. Until then, trunks use a fixed width and only parent-to-child branches vary.
- Square-root scale capped at about 1.5–8 px (counts range 1–31). Keep counts or leaf bars too.

---

## Appendix A. Simulator limitations and interpretation (ⓘ text)

**ⓘ text**:

> "**Limitations and interpretation**
>
> 1. Stated choices involve no monetary or other real-world consequences, and the model's constants are not calibrated to actual purchases. Predicted choice probabilities should therefore not be interpreted as vehicle sales, market shares or other real-world outcomes.
> 2. The model is estimated from 648 choices made by 54 drayage trucking companies surveyed in 2023–2024. Results may differ for a different sample, or for a survey period with different market and policy conditions.
> 3. The overall zero-emission vehicle transition in the truck sector depends not only on truck choices but also on fleet size and replacement decisions, financing and leasing options, vehicle availability, and federal and state policies.
> 4. The multinomial logit model presented in this dashboard assumes linear effects and no taste differences between fleets beyond the fleet-size and company-size effects it includes.
> 5. Predictions in shaded slider zones extrapolate beyond the tested attribute levels, and some estimated coefficients are not statistically significant (marked "Weak evidence").
>
> For more on how to interpret these results, see the Choice Experiment paper."

## Appendix B. Classical vs robust t

- **Classical t** assumes correct specification and independent observations. **Robust (sandwich) t** stays valid under some misspecification and, with Apollo's `panelData = TRUE`, allows for correlation among each fleet's 12 choices. Robust fits this model (648 choices from 54 fleets).
- **Significance changes (joint model, two-sided p, classical → robust):** `mu_unforced_ng` 0.013 → 0.19; `b_offsite_small_org` 0.098 → 0.25; `b_ocost_large_fleet` 0.068 → 0.14; `asc_hfcet_shift_adopter` 0.0002 → 0.023 (still significant).
- **Not significant under robust t:** `b_ocost_small_fleet`, `b_ocost_large_fleet`, `b_offsite_small_org`, `b_offsite_large_org`, `b_onsite_hfcet`, `asc_cngt`, `asc_dt`, `mu_unforced_ng`. The simulator marks the related controls.
