# H&N TNM Staging Trainer

A free web app for learning how head and neck cancers are staged under the
American Joint Committee on Cancer (AJCC) system.

**Open the app: <https://ohmstead.github.io/tnm/>**

**Last updated:** 15 December 2026<br>
**AJCC guidelines last checked:** 15 December 2026 (checked monthly)

> **Educational use only.** This is a study aid. It is not a clinical decision
> support system and must not be used to stage a real patient. Always confirm
> against the current AJCC Cancer Staging Manual or protocol.

## Goals

- **Teach the categories, not just the answer.** Every T, N and M choice is shown
  next to its full AJCC description, from least to most advanced, so learners see
  which features upstage a cancer.
- **Be clear about which edition applies.** AJCC is replacing its 8th edition one
  chapter at a time. The app labels every cancer with the edition in force.
- **Show what a stage means.** Results include a published survival curve for that
  stage where one exists, and say so where one does not.
- **Be checkable.** Every rule cites its AJCC chapter, and every cancer cites the
  publications behind it.

## AJCC edition used for each cancer

| Cancer | AJCC chapter | Edition | In effect since |
|---|---|---|---|
| Lip and Oral Cavity | 7 | 8th edition | January 2018 |
| Oropharynx — p16+ (HPV-associated) | 10 | **Version 9** | January 2026 |
| Oropharynx — p16- | 11 | 8th edition | January 2018 |
| Hypopharynx | 11 | 8th edition | January 2018 |
| Larynx | 13 | 8th edition | January 2018 |
| Salivary Glands | 8 | **Version 9** | January 2026 |
| Thyroid | 73, 74 | 8th edition | January 2018 |
| Cutaneous Carcinoma | 15 | 8th edition | January 2018 |
| Cervical Nodes & Unknown Primary | 6 | 8th edition | January 2018 |
| Nasopharynx | 9 | **Version 9** | January 2025 |
| Nasal Cavity and Paranasal Sinuses | 12 | 8th edition | January 2018 |
| Mucosal Melanoma | 14 | 8th edition | January 2018 |
| Soft Tissue Sarcoma | 40 | 8th edition | January 2018 |

Sources: AJCC [current staging system table](https://www.facs.org/media/c5ik5tkr/ajcc-current-staging-system-2026.pdf)
and [Version 9 protocol list](https://www.facs.org/quality-programs/cancer-programs/american-joint-committee-on-cancer/version-9/).
The Version 9 protocols AJCC has announced for January 2027 do not include any
cancer in this app.

The app follows AJCC. The international (UICC) TNM 9th edition differs for some
of these sites, so staging outside the United States may not match.

## How it works

1. Choose a cancer.
2. Choose clinical or pathological staging, where the two differ.
3. Pick the T, N and M categories from their descriptions.
4. Read the stage, the survival data for it, common pitfalls, and the sources.

It runs in any browser, works on a phone, and keeps working offline after the
first visit. It has no accounts and collects no data.

## Review the rules

[REVIEW.md](REVIEW.md) lists every category, stage rule and survival source in
the app, with citations, in a form that can be checked against the AJCC manual.
Changes to the rules are recorded in [data/CHANGELOG.md](data/CHANGELOG.md).

## Feedback

Corrections are welcome, especially staging errors. Use **Send feedback** in the
app or write to [headneck.tnm@gmail.com](mailto:headneck.tnm@gmail.com). Please do
not include patient information.

## Credits

Survival figures belong to their authors. Each is credited beside the figure in
the app and in [assets/survival/README.md](assets/survival/README.md). To cite this
project, see [CITATION.cff](CITATION.cff). This project is not affiliated with or
endorsed by the AJCC or the American College of Surgeons.
