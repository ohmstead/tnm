# CLAUDE.md

Static, mobile-first web app for learning AJCC head & neck cancer staging.
Students pick a site, choose T, N and M from lists of described categories, and get the prognostic stage
with the rule and citations behind it. **Educational use only — not for clinical
practice.** That disclaimer appears on the landing screen and every result
screen; do not remove it.

## Commands

```bash
node test/selftest.js              # MUST pass (0 failures) before finishing
node test/make-review.js > REVIEW.md   # regenerate after ANY data/ change
python3 -m http.server 8777        # run locally; no build step, no deps
```

CI runs both and blocks deployment on failure, including a check that
`REVIEW.md` matches `data/`.

## Layout

| Path | Role |
|---|---|
| `index.html` | Single page. All CSS lives in one `<style>` block; design tokens are CSS variables at the top, light and dark defined together. |
| `app.js` | Rendering only — `renderPicker`, `renderQuestion`, `renderResult`, and the `*HTML` helpers. Also URL/state serialisation. |
| `flow.js` | Which question comes next. Deliberately DOM-free so the audit can drive the real flow headlessly. |
| `engine.js` | Rule evaluation. Knows nothing about any cancer. |
| `data/sites/*.js` | One declarative module per site. Disease content lives here. |
| `data/common.js` | Shared AJCC 8e nodal schemes and stage-group table (used by 5+ sites). |
| `data/survival.js` | Survival figure references, endpoints, published estimates. |
| `test/selftest.js` | The exhaustive audit. |
| `REVIEW.md` | Generated. Never edit by hand. |
| `README.md` | For the public, not for build notes. The audit checks its edition table and check date against `data/`. |

## Boundaries

- **`data/` and `engine.js` are clinical content.** Do not change a staging rule,
  category definition, or citation unless the user explicitly asks and provides
  a source. UI work never needs to touch them.
- **Every rule needs a `source` field.** The audit fails without one.
- **No dependencies, no build step, no framework.** Vanilla ES modules served
  as-is. Don't add npm packages, bundlers, or CDN links (a CDN link would also
  break offline support).
- **`REVIEW.md` is generated** from the same modules the app imports, so it can't
  drift. Regenerate it; don't edit it.

## Hosting

GitHub Pages at <https://ohmstead.github.io/tnm/>, deployed by
`.github/workflows/deploy.yml` on every push to `main` once the audit passes.
The whole repository is published, so anything committed is public, including
files no page links to.

## Non-obvious decisions

Changing any of these without reason will look like a bug fix and be a
regression.

- **Ordered first-match stage rules.** Mirrors how the printed AJCC tables read,
  lets each rule carry its own citation, and makes the exhaustive audit possible.
- **The service worker is network-first, not cache-first.** This app makes
  clinical-teaching claims, so a published correction must reach students
  immediately rather than after a cache expiry. Cache-first was tried and
  rejected. Bump `CACHE` in `sw.js` when data changes.
- **The clinical/pathological toggle is hidden where c and p are identical**
  (salivary v9, nasopharynx, thyroid, mucosal melanoma) — `basisIsMeaningful()`.
  Showing it would spend a tap on a distinction without a difference.
- **Every T, N and M question is one list of categories with descriptions**, in
  ascending order, never a chain of sub-questions (size, then ENE, ...). Students
  learn what upstages a tumour by seeing the categories side by side. Composite
  criteria are still stored decomposed (`kind: 'derived'`) because the audit and
  the c/p comparison need the findings; `categoryOptions()` turns them into the
  list. Do not bring the step-by-step questions back.
- **Answers are stored as the category** (`N._=N2b`). Links shared before
  December 2026 carry findings (`N.nodes=...`) and must keep resolving.
- **`forces` on a category** skips downstream questions: Tis forces N0/M0 because
  carcinoma in situ cannot metastasise and AJCC stages no such combination.
- **`autofill()`** answers any question with exactly one option (unknown primary
  has only T0).
- **Pathological M0 renders as `cM0`** — AJCC defines no pM0 category.
- **The c/p comparison works backwards from the chosen category.** `crossBasis()`
  takes every set of findings behind it, reads each on the other basis, and shows
  those that change the stage. It returns nothing where the two bases use
  different findings (v9 HPV oropharynx), because a comparison would mislead.
- **Soft tissue sarcoma has no prognostic stage, on purpose.** AJCC publishes
  no stage groupings for chapter 40; the site sets `noStageGroups` to the
  explanation, keeps `stageGroups: { shared: [] }`, and the result screen shows
  TNM + FNCLCC grade where other sites show a stage. Three published proposals
  exist and disagree with each other — do not implement one.
- **`postQuestions` are asked after T/N/M** (sarcoma grade only). They land in
  the same `pre` namespace as `preQuestions`, so URL state and `when` clauses
  need no special case; only the ordering differs.
- **Only 3 of 13 sites are AJCC Version 9** (salivary, nasopharynx, HPV+
  oropharynx). Everything else is 8th edition. The app labels this everywhere
  because assuming the wrong edition is the most common staging error.

## Changing staging data

1. Update the site module, citing both the AJCC chapter/version and a
   peer-reviewed publication.
2. Add golden cases to `test/selftest.js` from the published stage-group table.
3. `node test/selftest.js` → 0 failures.
4. `node test/make-review.js > REVIEW.md`.
5. Record the change and its source in `data/CHANGELOG.md`.
6. Bump `CACHE` in `sw.js`.

Known deviations from the source deck (`HN_staging.pptx`) are documented in
`data/CHANGELOG.md` — most importantly, oral cavity T2 follows AJCC's published
correction (no upper DOI bound), so ≤2 cm with DOI >10 mm is **T2**, not T3.

## Survival figures

`data/survival.js` accounts for every reachable stage: it has a curve, or a
stated reason it has none. The audit enforces this, so a student is never shown a
figure that silently lacks their stage.

- Bundle (`bundled: true`) only figures whose licence allows cropping (CC BY,
  CC BY-NC). For the rest, including CC BY-ND, link to the source. The four
  *Lancet Oncology* and JAMA-family figures were added by the owner's decision.
- Check the edition, the endpoint and the numbers at risk against the paper.
  Multi-panel figures often put the 7th edition first.
- Look at the crop before shipping it: numbers at risk cut at the edge and
  colours merged by PNG compression have both happened.
- Papers (`*.pdf`) are git-ignored. Never commit one: the whole repository is
  published.
- Never wire up `assets/survival/unverified-oral-cavity.png`. Its source is
  unknown.

## Feedback

`FEEDBACK_EMAIL` in `app.js`. The site has no server, so the form opens a
pre-filled email and offers a copy button for devices with no mail app.
