# Survival figures

Images shown on the result screen. `data/survival.js` decides which figure goes
with which stage; `REVIEW.md` lists the stage-by-stage coverage.

## Shown in the app

All are cropped to the relevant panel; panel letters were removed.

| File | Source | Endpoint | By | Licence |
|---|---|---|---|---|
| `oral-cavity-ajcc8.png` | Struckmeier 2024, *Virchows Arch*, Fig 2B | Overall survival | Stage I–IVB | CC BY 4.0 |
| `oropharynx-hpv-clinical.png` | O'Sullivan 2016 (ICON-S), *Lancet Oncol*, Fig 3 | Overall survival | Clinical stage I–III | © Elsevier |
| `oropharynx-hpv-pathological.png` | Ho 2025, *Lancet Oncol*, Fig 3C (axis labels from 3A) | Overall survival | Pathological stage I–III | © Elsevier |
| `oropharynx-p16neg.png` | Yamashita 2019, *Eur Arch Otorhinolaryngol*, Fig 3C | Overall survival | Stage I–IV | CC BY 4.0 |
| `hypopharynx.png` | Tsai 2020, *World J Surg Oncol*, Fig 2A | Overall survival | Stage III–IVB, **AJCC 7** | CC BY 4.0 |
| `larynx.png` | Choi 2023, *Sci Rep*, Fig 1 | Overall survival | Stage I–IV | CC BY 4.0 |
| `salivary.png` | Huang 2026, *JAMA Otolaryngol*, Fig 2D (author manuscript) | Overall survival | Stage I–IV | © AMA |
| `thyroid.png` | Kim 2020, *Ther Adv Endocrinol Metab*, Fig 2b | Disease-specific survival | Stage I–III, IVB, differentiated | CC BY-NC 4.0 |
| `thyroid-anaplastic.png` | Onoda 2020, *Cancers*, Fig 2b | Overall survival | Stage IVA–IVC, anaplastic | CC BY 4.0 |
| `cutaneous.png` | Karia 2018, *JAMA Dermatol*, panel D | Overall survival | **T category** | © AMA |
| `nasopharynx.png` | Pan 2024, *JAMA Oncol*, Fig 2B | Overall survival | Stage IA–IVB | CC BY |
| `sinonasal.png` | Hafström 2022, *Eur Arch Otorhinolaryngol*, Fig 1b | Overall survival | Stage I–IVC | CC BY 4.0 |
| `mucosal-melanoma.png` | Xu 2021, *Radiat Oncol*, Fig 1 | Overall survival | Stage III–IVB | CC BY 4.0 |
| `sarcoma.png` | Du 2025, *J Otolaryngol Head Neck Surg*, Fig 1A | Overall survival | **T category** | CC BY-NC 4.0 |

## Linked, not shown

The figure could not be obtained or licensed, so the app links to it.

| Cancer | Source |
|---|---|
| Unknown primary | Boeker 2021, *Laryngoscope* |
| Medullary thyroid | Park 2018, *J Clin Endocrinol Metab* |

Both were chosen from their abstracts; the figures themselves could not
be opened to check.

## Not used

- `cutaneous_extra.png` — the complete four-panel Karia figure, kept in working
  copies for context. Not committed.
- `unverified-oral-cavity.png` — a five-stage cumulative survival curve whose
  source is unknown. Until December 2026 it was named `oral-cavity.png`, so the
  app showed it under an NCDB citation that does not match it. Do not use it
  until the paper is identified.

What is known, so this is not re-investigated from scratch:

- The numbers at risk at time 0 total **1788 patients** (I 338, II 349,
  III 346, IVA 452, IVB 303). The `oral-cavity` entry claims **NCDB** observed
  survival; NCDB oral cavity cohorts run to tens of thousands, so this is
  almost certainly a different cohort — probably single- or
  multi-institutional.
- Approximate 5-year survival read off the curves: I 85%, II 72%, III 73%,
  IVA 51%, IVB 25%. **Stages II and III cross and finish nearly identical** —
  an unusual non-monotonicity, and a useful fingerprint when matching the
  figure to a paper.
- The figure's title was cropped off above the plot area, so the image cannot
  identify itself.
- Ruled out: the source deck (`HN_staging.pptx`), whose oral cavity slide
  cites a 2026 *J Korean Soc Radiol* imaging review containing no survival
  curves, and whose only oral cavity images are category tables; and
  Ghantous et al, *Cancers* 2022;14(19):4632 (265 patients, different
  figures).

## Papers

PDFs are git-ignored: keep them in `papers/` on your own machine, and they are
neither committed nor deployed. With a local copy, the endpoint, cohort and figure number
recorded in `data/survival.js` can be re-verified.

| PDF | Paper |
|---|---|
| `papers/1-s2.0-S1470204515005604-main.pdf` | O'Sullivan B, et al. ICON-S. *Lancet Oncol.* 2016;17(4):440-451. |
| `papers/1-s2.0-S1470204525002815-main.pdf` | Ho AS, et al. AJCC9V pathological staging for HPV+ oropharyngeal carcinoma. *Lancet Oncol.* 2025;26(8). |
| `papers/nihms-2190032.pdf` | Huang SH, et al. Version 9 salivary gland classification. *JAMA Otolaryngol Head Neck Surg.* 2026;152(4):366-375. |
| `papers/jamadermatology_karia_2017_oi_170055.pdf` | Karia PS, et al. AJCC 7 vs 8 tumour classification for head & neck cutaneous SCC. *JAMA Dermatol.* 2018;154(2):175-181. |

`REVIEW.md` records the same per-figure provenance, generated from
`data/survival.js` rather than maintained by hand.

## Before you add a figure

- **Check the endpoint.** These papers do not all report the same thing:
  overall survival, disease-specific survival and recurrence-free survival are
  not interchangeable. `data/survival.js` records the endpoint per site and the
  app displays it. If you substitute a different figure, update that field.
- **Check the licence.** Most of these figures are copyrighted by the publisher.
  Committing one publishes it, because this repository deploys to GitHub Pages
  — that is a licensing decision, not a technical one. Options that avoid the
  problem: link out to the figure, use a figure from an open-access (CC BY)
  paper, or obtain permission. The figures now in this directory were added
  deliberately; the same question applies to every further one.
- **Keep it legible on a phone.** PNG, roughly 700–1200 px wide, under ~200 KB.
  Downscaling further does not help: the card is only ~310 px wide on a 375 px
  phone, so a wide multi-panel figure is unreadable inline no matter its pixel
  count. The result screen therefore links each figure to its own full-size
  file, and the stored image needs enough resolution to reward that tap.
  `pngquant --quality 70-96 --strip` typically cuts a KM figure by 60–75% with
  no visible loss; `sips --resampleWidth 1200` caps the width first if needed.
- **Include the stage labels** in the image itself — the app does not overlay
  them.
