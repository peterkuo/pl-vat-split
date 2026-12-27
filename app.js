'use strict';

const el = id => document.getElementById(id);
const languageKey = 'pl-vat-split.language';
const stateKey = 'pl-vat-split.state.v1';

const SAMPLE_STATE = Object.freeze({
  schemaVersion: 1,
  amountGrosze: 1_500_001, // 15 000,01 PLN (exact >15k MPP boundary)
  vatRate: 23,
  dir: 'grossToNet',
  isB2B: true,
  isAnnex15: true,
  exemptionYear: 2026,
  ytdNetGrosze: 16_000_000, // 160 000,00 PLN
  midYearEnabled: false,
  startDate: '2026-07-01',
  excludedSector: false
});

const EMPTY_STATE = Object.freeze({
  schemaVersion: 1,
  amountGrosze: 0,
  vatRate: 23,
  dir: 'grossToNet',
  isB2B: true,
  isAnnex15: false,
  exemptionYear: 2026,
  ytdNetGrosze: 0,
  midYearEnabled: false,
  startDate: '2026-01-01',
  excludedSector: false
});

let state = loadState();
let activeTab = 'calc';
let undoSnapshot = null;
let toastTimer = 0;

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

function formatInputPln(grosze) {
  const abs = Math.max(0, Math.round(grosze));
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  return frac === 0 ? String(whole) : `${whole}.${String(frac).padStart(2, '0')}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(SAMPLE_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(SAMPLE_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(SAMPLE_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {}
}

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
  } else if (undoBtn) {
    undoBtn.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, options.durationMs ?? 2400);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(languageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function setActiveTab(tab) {
  activeTab = tab === 'report' ? 'report' : 'calc';
  el('tabCalc').setAttribute('aria-selected', String(activeTab === 'calc'));
  el('tabReport').setAttribute('aria-selected', String(activeTab === 'report'));
  el('panelInputs').classList.toggle('is-active', activeTab === 'calc');
  el('panelReport').classList.toggle('is-active', activeTab === 'report');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'pl-vat-split', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const evalRes = evaluatePlVat(state);
  state = evalRes.config;

  // R130 reviewDue banner check (keeps calculator open)
  const reviewBanner = el('lawReviewBanner');
  if (isReviewOverdue()) {
    reviewBanner.hidden = false;
    reviewBanner.textContent = t.lawReviewBanner.replace('{reviewDue}', LAW_META.reviewDue);
  } else {
    reviewBanner.hidden = true;
  }

  // Sync active states for controls
  el('dirGrossToNet').setAttribute('aria-pressed', String(state.dir === 'grossToNet'));
  el('dirNetToGross').setAttribute('aria-pressed', String(state.dir === 'netToGross'));
  for (const btn of document.querySelectorAll('[data-rate]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === state.vatRate));
  }
  el('toggleB2B').setAttribute('aria-pressed', String(state.isB2B));
  el('toggleAnnex15').setAttribute('aria-pressed', String(state.isAnnex15));
  el('year2026Btn').setAttribute('aria-pressed', String(state.exemptionYear === 2026));
  el('year2025Btn').setAttribute('aria-pressed', String(state.exemptionYear === 2025));
  el('toggleMidYear').setAttribute('aria-pressed', String(state.midYearEnabled));
  el('startDateWrap').hidden = !state.midYearEnabled;
  if (el('startDateInput').value !== state.startDate) {
    el('startDateInput').value = state.startDate;
  }
  el('toggleExcluded').setAttribute('aria-pressed', String(state.excludedSector));

  // VAT Split Outputs
  const { vat, mpp, exemption } = evalRes;
  const netStr = formatPln(vat.netGrosze, code);
  const vatStr = formatPln(vat.vatGrosze, code);
  const grossStr = formatPln(vat.grossGrosze, code);

  el('outVatLabel').textContent = `${t.liveVat} (${vat.ratePct}%)`;
  el('outNet').textContent = netStr;
  el('outVat').textContent = vatStr;
  el('outGross').textContent = grossStr;
  el('mNet').textContent = netStr;
  el('mVat').textContent = vatStr;
  el('mGross').textContent = grossStr;

  el('splitSettlement').textContent = netStr;
  el('splitVat').textContent = vatStr;
  el('splitTotal').textContent = grossStr;

  // MPP status & checklist
  const mppBadge = el('mppStatusBadge');
  const mMppBadge = el('mMppBadge');
  mppBadge.className = 'pill-badge';
  mMppBadge.className = 'pill-badge';
  if (mpp.status === 'mandatory') {
    mppBadge.textContent = t.mppStatusMandatory;
    mMppBadge.textContent = t.mppStatusMandatory;
    mppBadge.classList.add('is-mandatory');
    mMppBadge.classList.add('is-mandatory');
  } else if (mpp.status === 'voluntary') {
    mppBadge.textContent = t.mppStatusVoluntary;
    mMppBadge.textContent = t.mppStatusVoluntary;
    mppBadge.classList.add('is-voluntary');
    mMppBadge.classList.add('is-voluntary');
  } else {
    mppBadge.textContent = t.mppStatusNone;
    mMppBadge.textContent = t.mppStatusNone;
    mppBadge.classList.add('is-none');
    mMppBadge.classList.add('is-none');
  }

  el('chkOver15k').classList.toggle('is-hit', mpp.checks.over15k);
  el('chkAnnex15').classList.toggle('is-hit', mpp.checks.annex15);
  el('chkB2B').classList.toggle('is-hit', mpp.checks.b2b);

  if (mpp.mandatory) {
    el('mppVerdict').textContent = t.mppVerdictMandatory;
  } else if (mpp.checks.exact15k && mpp.checks.b2b && mpp.checks.annex15) {
    el('mppVerdict').textContent = t.mppVerdictExact15k;
  } else {
    const reasons = [];
    if (!mpp.checks.over15k) reasons.push(t.reasonBelow15k);
    if (!mpp.checks.annex15) reasons.push(t.reasonNotAnnex15);
    if (!mpp.checks.b2b) reasons.push(t.reasonNotB2B);
    if (!mpp.checks.hasVat) reasons.push(t.reasonZeroVat);
    const tpl = mpp.voluntaryPossible ? t.mppVerdictVoluntary : t.mppVerdictNone;
    el('mppVerdict').textContent = tpl.replace('{reasons}', reasons.join(', '));
  }

  // Art. 113 Exemption Monitor
  const exBadge = el('exemptionBadge');
  const mLimBadge = el('mLimitBadge');
  const barFill = el('exemptionBarFill');
  exBadge.className = 'pill-badge';
  mLimBadge.className = 'pill-badge';
  barFill.className = 'bar-fill';
  barFill.style.width = `${Math.min(100, exemption.usagePct)}%`;
  mLimBadge.textContent = `Art. 113: ${exemption.usagePct.toFixed(1)}%`;

  if (exemption.status === 'excluded_sector') {
    exBadge.textContent = t.exemptionExcluded;
    exBadge.classList.add('is-exceeded');
    mLimBadge.classList.add('is-exceeded');
    barFill.classList.add('is-exceeded');
    el('exemptionVerdict').textContent = t.exemptionVerdictExcluded;
  } else if (exemption.status === 'exceeded') {
    exBadge.textContent = t.exemptionExceeded;
    exBadge.classList.add('is-exceeded');
    mLimBadge.classList.add('is-exceeded');
    barFill.classList.add('is-exceeded');
    el('exemptionVerdict').textContent = t.exemptionVerdictExceeded;
  } else if (exemption.status === 'near') {
    exBadge.textContent = t.exemptionNear;
    exBadge.classList.add('is-near');
    mLimBadge.classList.add('is-near');
    barFill.classList.add('is-near');
    el('exemptionVerdict').textContent = t.exemptionVerdictNear.replace('{pct}', exemption.usagePct.toFixed(1));
  } else {
    exBadge.textContent = t.exemptionOk;
    exBadge.classList.add('is-ok');
    mLimBadge.classList.add('is-ok');
    el('exemptionVerdict').textContent = t.exemptionVerdictOk;
  }

  el('exemptionLimitVal').textContent = formatPln(exemption.effectiveLimitGrosze, code);
  const proNote = el('exemptionProRataNote');
  if (exemption.isProRata) {
    proNote.hidden = false;
    proNote.textContent = t.exemptionProRataNote
      .replace('{days}', String(exemption.activeDays))
      .replace('{yearDays}', String(exemption.daysInYear))
      .replace('{year}', String(exemption.year));
  } else {
    proNote.hidden = true;
  }
  el('exemptionProjectedVal').textContent = formatPln(exemption.projectedNetGrosze, code);
  if (exemption.headroomGrosze >= 0) {
    el('exemptionHeadroomLabel').textContent = t.exemptionHeadroomLabel;
    el('exemptionHeadroomVal').textContent = formatPln(exemption.headroomGrosze, code);
  } else {
    el('exemptionHeadroomLabel').textContent = t.exemptionOverByLabel;
    el('exemptionHeadroomVal').textContent = formatPln(Math.abs(exemption.headroomGrosze), code);
  }
}

function syncInputsFromState() {
  el('amountInput').value = formatInputPln(state.amountGrosze);
  el('ytdInput').value = formatInputPln(state.ytdNetGrosze);
  el('startDateInput').value = state.startDate;
}

async function copyText(text, successMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? successMsg : failMsg);
  } catch {
    showToast(failMsg);
  }
}

// Wire controls
el('tabCalc').addEventListener('click', () => setActiveTab('calc'));
el('tabReport').addEventListener('click', () => setActiveTab('report'));

el('amountInput').addEventListener('input', event => {
  state.amountGrosze = parsePlnToGrosze(event.target.value, state.amountGrosze);
  saveState();
  render();
});

el('ytdInput').addEventListener('input', event => {
  state.ytdNetGrosze = parsePlnToGrosze(event.target.value, state.ytdNetGrosze);
  saveState();
  render();
});

el('startDateInput').addEventListener('change', event => {
  if (event.target.value) {
    state.startDate = event.target.value;
    saveState();
    render();
  }
});

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.addEventListener('click', () => {
    state.amountGrosze = parsePlnToGrosze(btn.dataset.preset, 0);
    el('amountInput').value = formatInputPln(state.amountGrosze);
    saveState();
    render();
  });
}

for (const btn of document.querySelectorAll('[data-dir]')) {
  btn.addEventListener('click', () => {
    state.dir = btn.dataset.dir;
    saveState();
    render();
  });
}

for (const btn of document.querySelectorAll('[data-rate]')) {
  btn.addEventListener('click', () => {
    state.vatRate = Number(btn.dataset.rate);
    saveState();
    render();
  });
}

el('toggleB2B').addEventListener('click', () => {
  state.isB2B = !state.isB2B;
  saveState();
  render();
});

el('toggleAnnex15').addEventListener('click', () => {
  state.isAnnex15 = !state.isAnnex15;
  saveState();
  render();
});

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.addEventListener('click', () => {
    const yr = Number(btn.dataset.year);
    state.exemptionYear = yr;
    if (state.startDate && /^\d{4}-\d{2}-\d{2}$/.test(state.startDate)) {
      state.startDate = `${yr}${state.startDate.slice(4)}`;
    }
    saveState();
    render();
  });
}

el('toggleMidYear').addEventListener('click', () => {
  state.midYearEnabled = !state.midYearEnabled;
  saveState();
  render();
});

el('toggleExcluded').addEventListener('click', () => {
  state.excludedSector = !state.excludedSector;
  saveState();
  render();
});

el('loadSampleBtn').addEventListener('click', () => {
  undoSnapshot = { ...state };
  state = normalizeConfig(SAMPLE_STATE);
  syncInputsFromState();
  saveState();
  render();
  showToast(messages[currentLang()].sampleLoadedToast, { canUndo: true, durationMs: 3200 });
});

el('resetBtn').addEventListener('click', () => {
  undoSnapshot = { ...state };
  state = normalizeConfig(EMPTY_STATE);
  syncInputsFromState();
  saveState();
  render();
  showToast(messages[currentLang()].resetToast, { canUndo: true, durationMs: 3200 });
});

undoBtn.addEventListener('click', () => {
  if (!undoSnapshot) return;
  state = normalizeConfig(undoSnapshot);
  undoSnapshot = null;
  syncInputsFromState();
  saveState();
  render();
  showToast(messages[currentLang()].undoneToast);
});

el('copySummaryBtn').addEventListener('click', () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluatePlVat(state);
  const mppLabel = res.mpp.status === 'mandatory'
    ? t.mppStatusMandatory
    : res.mpp.status === 'voluntary' ? t.mppStatusVoluntary : t.mppStatusNone;
  const text = [
    `${t.appTitle} (${LAW_META.region})`,
    `${t.liveNet}: ${formatPln(res.vat.netGrosze, code)} | ${t.liveVat} (${res.vat.ratePct}%): ${formatPln(res.vat.vatGrosze, code)} | ${t.liveGross}: ${formatPln(res.vat.grossGrosze, code)}`,
    `MPP (Art. 108a): ${mppLabel}`,
    `Art. 113 (${res.exemption.year}): ${formatPln(res.exemption.projectedNetGrosze, code)} / ${formatPln(res.exemption.effectiveLimitGrosze, code)} (${res.exemption.usagePct.toFixed(1)}%)`
  ].join('\n');
  copyText(text, t.copiedSummary, t.copyFailed);
});

el('copyMppNoteBtn').addEventListener('click', () => {
  const t = messages[currentLang()];
  copyText('mechanizm podzielonej płatności', t.copiedMppNote, t.copyFailed);
});

el('printReportBtn').addEventListener('click', () => {
  window.print();
});

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(languageKey, choice);
    else localStorage.removeItem(languageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    copyText(summary, t.shareCopied, t.shareFailed);
  };
}

syncInputsFromState();
translate();
