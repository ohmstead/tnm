// flow.js — deciding which question comes next.
//
// Kept separate from app.js (which touches the DOM) so the exhaustive audit in
// test/selftest.js can drive the real question flow headlessly in Node and
// prove that no site can dead-end: every path of answers must reach a complete
// TNM and a stage.

import {
  resolveSpec,
  resolveDerived,
  resolveStage,
  resolveAxis,
  categoryOptions,
  stepCombinations,
  specFor,
  stageRulesFor,
  basesFor,
  basisIsMeaningful,
  forcedBy
} from './engine.js';

export const AXES = ['T', 'N', 'M'];

/**
 * Questions asked AFTER T/N/M rather than before.
 *
 * Only soft tissue sarcoma uses this, for FNCLCC grade. Grade is not part of
 * the TNM string, but for that chapter it is the rest of the AJCC answer, and
 * asking it first — the way `preQuestions` are asked — would put a pathology
 * detail ahead of the tumour itself. Answers land in the same `pre` namespace,
 * so URL serialisation, `when` clauses and the audit need no special case.
 */
export function postQuestions(site) {
  return site.postQuestions || [];
}

/** True when an item's skipWhen condition is satisfied by the answers so far. */
export function skipped(item, answers) {
  return (
    !!item.skipWhen &&
    Object.entries(item.skipWhen).every(([k, vals]) => vals.includes(answers[k]))
  );
}

const AXIS_PROMPT = {
  T: 'Primary tumour (T)',
  N: 'Regional lymph nodes (N)',
  M: 'Distant metastasis (M)'
};

/**
 * The one question an axis asks: pick the category from a list that shows each
 * category next to its AJCC description. Every axis of every site uses this
 * format, so a student learns the categories themselves and can see, reading
 * down the list, which feature moves a tumour from one to the next.
 *
 * Where clinical and pathological definitions differ the prompt says which set
 * is on screen, because the two lists look alike and are not.
 */
export function axisQuestion(site, axis, basis, pre) {
  const spec = resolveSpec(specFor(site, axis, basis), pre);
  if (!spec) return null;
  let prompt = spec.prompt || AXIS_PROMPT[axis];
  if (basisIsMeaningful(site) && !site.axes[axis].shared) prompt += ` — ${basis}`;
  const help =
    spec.help ??
    (spec.kind === 'derived' ? spec.steps.map((s) => s.help).filter(Boolean).join(' ') : undefined);
  return { id: '_', prompt, help: help || undefined, options: categoryOptions(spec), category: true };
}

/**
 * Fill in any question that has only one possible answer.
 *
 * The cervical nodes & unknown primary chapter has exactly one T category (T0,
 * by definition), and asking a question with a single option wastes a tap
 * without teaching anything. Applied before deciding what to ask and before
 * reading off the categories, so the URL and the result stay consistent.
 */
export function autofill(site, st) {
  const basis = st.basis || basesFor(site)[0];
  let next = st;
  for (const q of [...(site.preQuestions || []), ...postQuestions(site)]) {
    if (skipped(q, next.pre) || next.pre[q.id]) continue;
    if (q.options.length === 1 && !q.options[0].redirect) {
      next = { ...next, pre: { ...next.pre, [q.id]: q.options[0].value } };
    }
  }
  for (const axis of AXES) {
    const step = axisQuestion(site, axis, basis, next.pre);
    if (step && step.options.length === 1 && !next[axis]._) {
      next = { ...next, [axis]: { _: step.options[0].value } };
    }
  }
  return next;
}

/** Resolve an axis to its category value, or null if not yet fully answered. */
export function axisValue(site, st, axis) {
  const spec = resolveSpec(specFor(site, axis, st.basis || basesFor(site)[0]), st.pre);
  return resolveAxis(spec, st[axis]);
}

/**
 * The first unanswered question given the current answers, or null when the
 * staging is complete. Order: pre-questions, staging basis, T, N, M, then any
 * post-questions — skipping any axis a previous answer forces (Tis forces N0 M0).
 */
export function nextQuestion(site, stIn) {
  const st = autofill(site, stIn);
  for (const q of site.preQuestions || []) {
    if (skipped(q, st.pre)) continue;
    if (!st.pre[q.id]) return { kind: 'pre', q };
  }

  if (basisIsMeaningful(site) && !st.basis) return { kind: 'basis' };

  const basis = st.basis || basesFor(site)[0];
  const forced = {};

  for (const axis of AXES) {
    const spec = resolveSpec(specFor(site, axis, basis), st.pre);
    if (!spec) continue;
    if (forced[axis]) continue;

    const value = axisValue(site, st, axis);
    if (!value) return { kind: 'axis', axis, spec, step: axisQuestion(site, axis, basis, st.pre) };
    Object.assign(forced, forcedBy(spec, value) || {});
  }

  for (const q of postQuestions(site)) {
    if (skipped(q, st.pre)) continue;
    if (!st.pre[q.id]) return { kind: 'pre', q };
  }

  return null;
}

/** The complete T/N/M, filling in any categories forced by an earlier answer. */
export function withForced(site, stIn) {
  const st = autofill(site, stIn);
  const basis = st.basis || basesFor(site)[0];
  const out = { T: null, N: null, M: null };
  const forced = {};
  for (const axis of AXES) {
    if (forced[axis]) {
      out[axis] = forced[axis];
      continue;
    }
    const spec = resolveSpec(specFor(site, axis, basis), st.pre);
    const v = axisValue(site, st, axis);
    out[axis] = v;
    if (v && spec) Object.assign(forced, forcedBy(spec, v) || {});
  }
  return out;
}

/**
 * What the same findings would be called on the OTHER staging basis, when that
 * changes the stage.
 *
 * The student picks a category, not individual findings, and one category can
 * cover several sets of findings: cN3b is any node with overt ENE, but on the
 * specimen a single ipsilateral node ≤3 cm with ENE is pN2a and the rest are
 * pN3b. So this works out every set of findings behind the chosen category,
 * reads each under the other basis, and returns only the readings that give a
 * different stage. Each comes with the description that has to be true for it.
 *
 * Returns [] when the two bases are built from different findings (AJCC v9
 * HPV-associated oropharynx: imaging ENE and laterality against a node count),
 * because those are not comparable and a comparison would mislead.
 */
export function crossBasis(site, stIn) {
  if (!basisIsMeaningful(site) || basesFor(site).length !== 2) return [];
  const st = autofill(site, stIn);
  const basis = st.basis || basesFor(site)[0];
  const other = basis === 'clinical' ? 'pathological' : 'clinical';
  const vals = withForced(site, st);
  const here = resolveStage(stageRulesFor(site, basis), { ...vals, pre: st.pre });
  if (!here) return [];

  let readings = [{ vals: {}, why: [] }];
  for (const axis of AXES) {
    const a = resolveSpec(specFor(site, axis, basis), st.pre);
    const b = resolveSpec(specFor(site, axis, other), st.pre);
    let options;
    if (a === b) {
      options = [{ value: vals[axis] }];
    } else {
      if (a?.kind !== 'derived' || b?.kind !== 'derived') return [];
      const shape = (s) => JSON.stringify(s.steps.map((x) => [x.id, x.options.map((o) => o.value)]));
      if (shape(a) !== shape(b)) return [];
      const findings = stepCombinations(a.steps).filter(
        (c) => resolveDerived(a, c)?.value === vals[axis]
      );
      const seen = new Map();
      for (const f of findings) {
        const got = resolveDerived(b, f);
        if (got && !seen.has(got.value)) seen.set(got.value, got.rule.detail);
      }
      options = [...seen].map(([value, detail]) => ({ value, detail }));
    }
    readings = readings.flatMap((r) =>
      options.map((o) => ({
        vals: { ...r.vals, [axis]: o.value },
        why: o.value === vals[axis] ? r.why : [...r.why, { axis, value: o.value, detail: o.detail }]
      }))
    );
  }
  return readings
    .map((r) => ({
      ...r,
      basis: other,
      stage: resolveStage(stageRulesFor(site, other), { ...r.vals, pre: st.pre })?.stage
    }))
    .filter((r) => r.stage && r.stage !== here.stage);
}

/** A blank answer sheet for a site. */
export function blankState(siteId) {
  return { siteId, basis: undefined, pre: {}, T: {}, N: {}, M: {} };
}

/** Record an answer for a question returned by nextQuestion, immutably. */
export function answer(st, q, value) {
  const next = { ...st, pre: { ...st.pre }, T: { ...st.T }, N: { ...st.N }, M: { ...st.M } };
  if (q.kind === 'pre') next.pre[q.q.id] = value;
  else if (q.kind === 'basis') next.basis = value;
  else next[q.axis][q.step.id] = value;
  return next;
}

/** The choices available for a question, as plain values. */
export function choicesFor(site, q) {
  if (q.kind === 'pre') return q.q.options;
  if (q.kind === 'basis') {
    return basesFor(site).map((b) => ({ value: b, label: b }));
  }
  return q.step.options;
}
