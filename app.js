// app.js — router, question flow, rendering.
//
// All staging logic lives in engine.js and data/. This file only decides what
// question to show next and how to draw it.

import { SITES, SITE_BY_ID, AJCC_REFERENCE } from './data/sites.js';
import { survivalFor, curveFor } from './data/survival.js';
import {
  resolveStage,
  stageRulesFor,
  basesFor,
  basisIsMeaningful,
  formatTNM
} from './engine.js';
import { AXES, nextQuestion, withForced, axisValue, crossBasis } from './flow.js';

const app = document.getElementById('app');
const tnmbar = document.getElementById('tnmbar');
const htitle = document.getElementById('htitle');
const backBtn = document.getElementById('back');
const homeBtn = document.getElementById('home');


/* ------------------------------------------------------------------ *
 * State <-> URL
 * ------------------------------------------------------------------ */

// #/siteId/basis?pre.x=v&T.step=v&N.step=v&M._=M0
function readState() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const [siteId, basis] = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);
  const st = { siteId, basis, pre: {}, T: {}, N: {}, M: {} };
  for (const [k, v] of params) {
    const [scope, key] = k.split('.');
    if (st[scope]) st[scope][key] = v;
  }
  return st;
}

function writeState(st, replace = false) {
  const params = new URLSearchParams();
  for (const scope of ['pre', 'T', 'N', 'M']) {
    for (const [k, v] of Object.entries(st[scope] || {})) params.set(`${scope}.${k}`, v);
  }
  const q = params.toString();
  const hash = `#/${[st.siteId, st.basis].filter(Boolean).join('/')}${q ? '?' + q : ''}`;
  if (replace) history.replaceState(null, '', hash);
  else location.hash = hash;
}

/* ------------------------------------------------------------------ *
 * Rendering helpers
 * ------------------------------------------------------------------ */

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

function editionBadge(site) {
  const v9 = site.edition.version === 9;
  return `<span class="badge ${v9 ? 'v9' : 'e8'}">AJCC v${site.edition.version}</span>`;
}

/**
 * Answer buttons. Category answers (T, N, M, grade) put the category itself in
 * a left-hand column with its description beside it. A category that can be
 * reached by more than one route lists every route.
 */
function optionsHTML(options, category) {
  return options
    .map((o) => {
      const detail =
        o.details?.length > 1
          ? `<span class="od any"><span class="anyof">Any one of:</span>${o.details
              .map((d) => `<span class="route">${esc(d)}</span>`)
              .join('')}</span>`
          : o.detail
            ? `<span class="od">${esc(o.detail)}</span>`
            : '';
      return `<button class="opt${category ? ' cat' : ''}" data-value="${esc(o.value)}">
        <span class="ol">${esc(o.label)}</span>
        ${detail}
      </button>`;
    })
    .join('');
}

function citationsHTML(site) {
  const c = site.citations;
  let html = `<div class="card"><h3>Sources</h3>`;
  html += `<p class="cite"><b>Staging system:</b> ${esc(c.ajcc.text)}${
    c.ajcc.url ? ` — <a href="${esc(c.ajcc.url)}" target="_blank" rel="noopener">source</a>` : ''
  }</p>`;
  for (const p of c.papers) {
    html += `<p class="cite"><b>Publication:</b> ${esc(p.text)}${
      p.doi ? ` doi:${esc(p.doi)}` : ''
    }${p.url ? ` — <a href="${esc(p.url)}" target="_blank" rel="noopener">link</a>` : ''}</p>`;
  }
  if (c.sourcingNote) html += `<p class="cite"><em>${esc(c.sourcingNote)}</em></p>`;
  html += `<p class="cite"><b>Up to date:</b> <a href="${esc(
    AJCC_REFERENCE.url
  )}" target="_blank" rel="noopener">AJCC Current Staging System (2026)</a>, checked ${esc(
    AJCC_REFERENCE.checked
  )}.</p>`;
  return html + `</div>`;
}

function survivalHTML(site, basis, pre, stage, T) {
  const s = survivalFor(site.id, basis, pre);
  if (!s) return '';
  const byT = s.by === 'T';
  const c = curveFor(s, stage, T);
  const what = byT ? c.code : `stage ${c.code}`;
  const link = (l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.text)}</a>`;

  let html = `<div class="card"><h3>Survival — ${byT ? '' : 'stage '}<span class="code">${esc(c.code)}</span></h3>`;

  // Say which curve is theirs before showing the figure. Where the figure has
  // none, say so, so nobody reads the nearest line as their own.
  if (!c.label) {
    html += `<p class="nocurve"><b>No curve for ${esc(what)} in this figure.</b> ${esc(c.gap)}${
      c.link ? ` See instead: ${link(c.link)}.` : ''
    }</p>`;
  } else if (s.bundled) {
    html += `<p class="why">Read the curve labelled <b>${esc(c.label)}</b>.${
      c.link ? ` For the subdivided stage: ${link(c.link)}.` : ''
    }</p>`;
  }

  if (s.bundled) {
    // Inside the card a figure scales down to ~310px on a phone, too small to
    // read the axes, so the image links to itself at full resolution.
    html += `<a class="survival-zoom" href="assets/survival/${esc(
      s.key
    )}.png" target="_blank" rel="noopener">
      <img class="survival" alt="${esc(s.endpoint)} curves — ${esc(
        s.figure
      )}" src="assets/survival/${esc(s.key)}.png" loading="lazy" decoding="async"
        onerror="this.parentElement.hidden=true">
      <span class="survival-hint">Tap the figure to open it full size</span>
    </a>`;
  } else {
    html += `<p class="why">The figure is not reproduced here. ${esc(
      s.figure
    )}: <a href="${esc(s.url)}" target="_blank" rel="noopener">view it at the source</a>.</p>`;
  }

  const estimate = s.stages?.[stage];
  if (estimate) html += `<p class="why"><b>${esc(estimate)}</b> for stage ${esc(stage)}.</p>`;
  html += `<p class="cite">${esc(s.endpoint)} by ${byT ? 'T category' : 'stage'}${
    s.edition ? `, staged with the <b>${esc(s.edition)}</b>` : ''
  }. ${esc(s.cohort)}.</p>`;
  if (s.note) html += `<p class="cite">${esc(s.note)}</p>`;
  if (estimate && s.stagesSource) html += `<p class="cite">Estimate: ${esc(s.stagesSource)}</p>`;
  html += `<p class="cite">${esc(s.citation)} ${esc(s.figure)}. <a href="${esc(
    s.url
  )}" target="_blank" rel="noopener">Source</a>${
    s.bundled && s.licence
      ? `. Cropped from the original, <a href="${esc(
          s.licence.url
        )}" target="_blank" rel="noopener">${esc(s.licence.name)}</a>`
      : ''
  }.</p>`;
  return html + `</div>`;
}

const DISCLAIMER = `<p class="disclaimer"><b>Educational use only.</b> This tool is a study aid for
learning AJCC staging rules. It is not a clinical decision support system and must not be used to
stage a real patient. Always confirm against the current AJCC Cancer Staging Manual or protocol.</p>`;

/* ------------------------------------------------------------------ *
 * Feedback
 *
 * The site is static, so a message is handed to the student's own mail app,
 * already addressed and filled in. Many phones and shared computers have no
 * mail app set up, and a mailto: link then fails without a word, so the form
 * also offers "Copy message" and shows the address.
 * ------------------------------------------------------------------ */

const FEEDBACK_EMAIL = 'headneck.tnm@gmail.com';

const FEEDBACK_TYPES = [
  'Staging error',
  'Survival curve',
  'Something is broken',
  'Suggestion',
  'Other'
];

/** The message, plus what is needed to reproduce the screen it came from. */
function feedbackMessage(type, text, context) {
  const lines = [text.trim(), '', '---', `Type: ${type}`];
  if (context) {
    lines.push(`Cancer: ${context.site}`, `Edition: ${context.edition}`, `Result: ${context.result}`);
  }
  lines.push(`Page: ${location.href}`);
  return {
    subject: `H&N Staging feedback: ${type}${context ? ` (${context.short})` : ''}`,
    body: lines.join('\n')
  };
}

function feedbackHTML() {
  return `<button class="btn feedback" id="feedback" aria-expanded="false"
      aria-controls="feedbackform">Send feedback</button>
    <form class="card" id="feedbackform" hidden>
      <h3>Feedback</h3>
      <label class="fl" for="fbtype">Type</label>
      <select class="fi" id="fbtype">${FEEDBACK_TYPES.map(
        (t) => `<option>${esc(t)}</option>`
      ).join('')}</select>
      <label class="fl" for="fbtext">Message</label>
      <textarea class="fi" id="fbtext" rows="5" required></textarea>
      <p class="cite" id="fbnote">Do not include patient information. The page you are on is attached.</p>
      <div class="btnrow">
        <button class="btn primary" type="submit">Open in email</button>
        <button class="btn" type="button" id="fbcopy">Copy message</button>
      </div>
      <p class="cite" id="fbstatus" role="status">Or write to
        <a href="mailto:${FEEDBACK_EMAIL}">${FEEDBACK_EMAIL}</a>.</p>
    </form>`;
}

function wireFeedback(context) {
  const open = document.getElementById('feedback');
  const form = document.getElementById('feedbackform');
  const text = document.getElementById('fbtext');
  const status = document.getElementById('fbstatus');
  const message = () =>
    feedbackMessage(document.getElementById('fbtype').value, text.value, context);

  open.addEventListener('click', () => {
    form.hidden = !form.hidden;
    open.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) text.focus();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!text.value.trim()) {
      text.focus();
      return;
    }
    const m = message();
    location.href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(
      m.subject
    )}&body=${encodeURIComponent(m.body)}`;
    status.textContent = `If no email opened, use "Copy message" and send it to ${FEEDBACK_EMAIL}.`;
  });
  document.getElementById('fbcopy').addEventListener('click', async () => {
    if (!text.value.trim()) {
      text.focus();
      return;
    }
    const m = message();
    try {
      await navigator.clipboard.writeText(`To: ${FEEDBACK_EMAIL}\nSubject: ${m.subject}\n\n${m.body}`);
      status.textContent = `Copied. Send it to ${FEEDBACK_EMAIL}.`;
    } catch {
      status.textContent = `Copying was blocked. Select your text and send it to ${FEEDBACK_EMAIL}.`;
    }
  });
}

/* ------------------------------------------------------------------ *
 * Screens
 * ------------------------------------------------------------------ */

function renderPicker() {
  htitle.textContent = 'H&N Staging';
  backBtn.hidden = true;
  homeBtn.hidden = true; // already home
  tnmbar.innerHTML = '';

  app.innerHTML = `
    <div class="sitelist" id="sitelist">
      ${SITES.map(
        // Badge is a sibling of the name, not inside it, so the name can
        // ellipsis without taking the badge with it.
        (s) => `<button class="opt" data-site="${esc(s.id)}">
          <span class="ol">${esc(s.name)}</span>${editionBadge(s)}
        </button>`
      ).join('')}
    </div>
    ${feedbackHTML()}
    ${DISCLAIMER}`;
  wireFeedback(null);

  app.querySelectorAll('[data-site]').forEach((el) =>
    el.addEventListener('click', () => {
      writeState({ siteId: el.dataset.site, pre: {}, T: {}, N: {}, M: {} });
    })
  );
}

function renderTnmBar(site, st) {
  const basis = st.basis || basesFor(site)[0];
  const vals = withForced(site, st);
  const chips = [];
  if (basisIsMeaningful(site) && st.basis) {
    chips.push(
      `<button class="tnmchip" data-clear="basis">${basis === 'pathological' ? 'pTNM' : 'cTNM'}</button>`
    );
  }
  for (const axis of AXES) {
    const v = vals[axis];
    chips.push(
      v
        ? `<button class="tnmchip" data-clear="${axis}">${esc(v)}</button>`
        : `<button class="tnmchip" disabled>${axis}</button>`
    );
  }
  // A post-question answer (FNCLCC grade) rides in the same bar as the TNM
  // chips, because for its chapter it is part of the answer, not a preamble.
  for (const q of site.postQuestions || []) {
    const v = st.pre[q.id];
    if (v) chips.push(`<button class="tnmchip" data-clear-pre="${esc(q.id)}">${esc(v)}</button>`);
  }

  tnmbar.innerHTML = chips.join('');
  tnmbar.querySelectorAll('[data-clear-pre]').forEach((el) =>
    el.addEventListener('click', () => {
      const next = { ...st, pre: { ...st.pre } };
      delete next.pre[el.dataset.clearPre];
      writeState(next);
    })
  );
  tnmbar.querySelectorAll('[data-clear]').forEach((el) =>
    el.addEventListener('click', () => {
      const scope = el.dataset.clear;
      const next = { ...st };
      if (scope === 'basis') {
        next.basis = undefined;
        next.T = {};
        next.N = {};
        next.M = {};
      } else {
        // Clearing an axis also clears the ones after it, since a later
        // answer may no longer be reachable.
        const from = AXES.indexOf(scope);
        AXES.slice(from).forEach((a) => (next[a] = {}));
      }
      writeState(next);
    })
  );
}

function renderQuestion(site, st, next) {
  const isPre = next.kind === 'pre';
  const isBasis = next.kind === 'basis';

  let prompt, help, options;
  if (isPre) {
    prompt = next.q.prompt;
    help = next.q.help;
    options = next.q.options;
  } else if (isBasis) {
    prompt = 'Staging basis';
    help = site.basisNote;
    options = basesFor(site).map((b) => ({
      value: b,
      label: b === 'clinical' ? 'Clinical (cTNM)' : 'Pathological (pTNM)',
      detail:
        b === 'clinical'
          ? 'Examination, imaging and biopsy, before definitive treatment.'
          : 'After resection and neck dissection, using the specimen.'
    }));
  } else {
    prompt = next.step.prompt;
    help = next.step.help;
    options = next.step.options;
  }
  // T, N and M always, plus grade: anything whose answer IS a category code.
  const category = !isBasis && (next.kind === 'axis' || options.every((o) => o.label === o.value));

  // Chapters selected by a biomarker warn about it before the first answer.
  const firstStep = !Object.keys(st.pre).length && !st.basis && !axisValue(site, st, 'T');
  const requiresHTML =
    site.requires && firstStep
      ? `<div class="note"><b>Check the biomarker first.</b> ${esc(site.requires.text)}
         <a href="#/${esc(site.requires.otherSite)}">Switch to the other chapter</a>.</div>`
      : '';

  app.innerHTML = `
    ${requiresHTML}
    <div class="prompt">${esc(prompt)}</div>
    ${help ? `<p class="help">${esc(help)}</p>` : ''}
    <div class="opts" role="group">${optionsHTML(options, category)}</div>`;

  app.querySelectorAll('.opt').forEach((el) =>
    el.addEventListener('click', () => {
      const value = el.dataset.value;
      const opt = options.find((o) => o.value === value);
      const s = { ...st, pre: { ...st.pre }, T: { ...st.T }, N: { ...st.N }, M: { ...st.M } };

      if (opt?.redirect) {
        // e.g. a p16-positive unknown primary belongs in another chapter.
        writeState({ siteId: opt.redirect, pre: {}, T: {}, N: {}, M: {} });
        return;
      }
      if (isPre) s.pre[next.q.id] = value;
      else if (isBasis) s.basis = value;
      else s[next.axis] = { _: value };
      writeState(s);
    })
  );
}

/**
 * Where the same findings would be staged differently on the other basis, show
 * both, with the description that has to be true for the other reading.
 */
function crossBasisHTML(site, st, basis, vals, stage) {
  return crossBasis(site, st)
    .map((alt) => {
      const here = { label: basis, stage, tnm: formatTNM(vals, basis) };
      const there = { label: alt.basis, stage: alt.stage, tnm: formatTNM(alt.vals, alt.basis) };
      const pair = basis === 'clinical' ? [here, there] : [there, here];
      const prefix = alt.basis === 'clinical' ? 'c' : 'p';
      return `<div class="cp">${pair
        .map(
          (b) => `<div class="cpbox"><div class="stagelabel">${esc(b.label)}</div>
          <div class="stage">${esc(b.stage)}</div>
          <div class="cite" style="margin:4px 0 0">${esc(b.tnm)}</div></div>`
        )
        .join('')}</div>
        <div class="note"><b>The ${esc(alt.basis)} stage can differ here.</b> It is stage ${esc(
          alt.stage
        )} if the same nodes meet ${alt.why
          .map((w) => `<b>${prefix}${esc(w.value)}</b>: ${esc(w.detail)}`)
          .join(' ')} ${esc(site.basisNote || '')}</div>`;
    })
    .join('');
}

function renderResult(site, st) {
  const basis = st.basis || basesFor(site)[0];
  const vals = withForced(site, st);
  const rules = stageRulesFor(site, basis);

  // Some chapters have no prognostic stage at all. AJCC publishes T, N, M and
  // grade for head and neck soft tissue sarcoma and no stage groupings, so the
  // honest result screen leads with TNM + grade and says why there is no stage,
  // rather than borrowing someone's unendorsed proposal.
  const result = site.noStageGroups ? null : resolveStage(rules, { ...vals, pre: st.pre });

  if (!site.noStageGroups && !result) {
    app.innerHTML = `<div class="note"><b>No stage group defined.</b> AJCC defines no prognostic
      stage for ${esc(formatTNM(vals, basis))} in this chapter. This is a gap in the app's data —
      please report it.</div>`;
    return;
  }

  const cpHTML = result ? crossBasisHTML(site, st, basis, vals, result.stage) : '';

  htitle.textContent = site.short;

  // Same two-column card either way. Where a site has stage groups the pair is
  // stage + TNM; where it has none it is TNM + the post-question that completes
  // the AJCC answer (grade, for sarcoma).
  const headline = site.noStageGroups
    ? (() => {
        const q = (site.postQuestions || [])[0];
        return `
    <div class="stagecard">
      <div class="stagelabel">TNM</div>
      <div class="stagedash" aria-hidden="true"></div>
      <div class="stagelabel">${esc(q?.short || q?.prompt || 'Stage')}</div>
      <div class="stage tnm">${esc(formatTNM(vals, basis))}</div>
      <div class="stagedash" aria-hidden="true">—</div>
      <div class="stage">${esc(q ? st.pre[q.id] : '—')}</div>
    </div>
    <div class="note"><b>No prognostic stage group.</b> ${esc(site.noStageGroups)}</div>`;
      })()
    : `
    <div class="stagecard">
      <div class="stagelabel">Prognostic</div>
      <div class="stagedash" aria-hidden="true"></div>
      <div class="stagelabel">TNM</div>
      <div class="stage">Stage ${esc(result.stage)}</div>
      <div class="stagedash" aria-hidden="true">—</div>
      <div class="stage tnm">${esc(formatTNM(vals, basis))}</div>
    </div>`;

  app.innerHTML = `
    ${headline}
    ${cpHTML}
    ${site.stageGroupCaveat ? `<div class="note"><b>Check this stage label.</b> ${esc(site.stageGroupCaveat)}</div>` : ''}

    ${survivalHTML(site, basis, st.pre, result?.stage, vals.T)}

    ${
      site.notes?.length
        ? `<div class="card"><h3>Notes &amp; pitfalls</h3>
           <ul class="notes">${site.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>`
        : ''
    }

    ${citationsHTML(site)}

    <div class="btnrow">
      <button class="btn primary" id="again">Stage another</button>
      <button class="btn" id="restart">Change site</button>
    </div>
    ${feedbackHTML()}
    ${DISCLAIMER}`;

  wireFeedback({
    site: site.name,
    short: site.short,
    edition: site.edition.label,
    result: `${formatTNM(vals, basis)}${result ? `, stage ${result.stage}` : ''}`
  });

  document
    .getElementById('again')
    .addEventListener('click', () => writeState({ siteId: site.id, pre: {}, T: {}, N: {}, M: {} }));
  document.getElementById('restart').addEventListener('click', () => {
    location.hash = '#/';
  });
}

/* ------------------------------------------------------------------ *
 * Router
 * ------------------------------------------------------------------ */

function render() {
  const st = readState();
  const site = SITE_BY_ID[st.siteId];

  if (!site) {
    renderPicker();
    return;
  }

  htitle.innerHTML = `${esc(site.short)}${editionBadge(site)}`;
  backBtn.hidden = false;
  homeBtn.hidden = false;
  renderTnmBar(site, st);

  const next = nextQuestion(site, st);
  if (next) {
    renderQuestion(site, st, next);
    window.scrollTo(0, 0);
  } else {
    renderResult(site, st);
    window.scrollTo(0, 0);
  }
}

backBtn.addEventListener('click', () => history.back());
homeBtn.addEventListener('click', () => {
  location.hash = '#/';
});
window.addEventListener('hashchange', render);
render();

// Offline support: the whole app is static, so cache the shell aggressively.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
