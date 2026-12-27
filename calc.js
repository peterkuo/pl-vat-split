'use strict';

// Poland VAT (23% / 8% / 5%) Net/Gross split, Mandatory Split Payment (MPP, Art. 108a)
// & Subjective VAT Exemption Threshold (Art. 113 ust. 1 & 9, PLN 200k 2025 / PLN 240k 2026).
// All monetary amounts are computed in integer grosze (1 PLN = 100 groszy) for zero-cent drift.

const LAW_META = Object.freeze({
  region: 'PL',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2026-12-31',
  authority: 'Ministerstwo Finansów / Krajowa Administracja Skarbowa (Ustawa o VAT)',
  officialUrl: 'https://www.podatki.gov.pl/vat/'
});

const VAT_RATES = Object.freeze([23, 8, 5]);
const EXEMPTION_LIMITS_GROSZE = Object.freeze({
  2025: 20_000_000, // 200 000,00 PLN (Art. 113 ust. 1 until 2025-12-31)
  2026: 24_000_000  // 240 000,00 PLN (Art. 113 ust. 1 from 2026-01-01)
});
const MPP_THRESHOLD_GROSZE = 1_500_000; // > 15 000,00 PLN gross triggers Art. 108a ust. 1a
const MAX_GROSZE = 100_000_000_000;     // 1 000 000 000,00 PLN safety cap
const MS_PER_DAY = 86_400_000;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toIsoDateString(input = new Date()) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    return input.trim();
  }
  const d = input instanceof Date && !Number.isNaN(input.getTime()) ? input : new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function isReviewOverdue(now = new Date()) {
  return toIsoDateString(now) > LAW_META.reviewDue;
}

function clampGrosze(grosze, fallback = 0) {
  const n = Number(grosze);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_GROSZE, Math.max(0, Math.round(n)));
}

function parsePlnToGrosze(raw, fallback = 0) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return fallback;
    return clampGrosze(Math.round(raw * 100), fallback);
  }
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\s\u00A0złPLN]/gi, '').trim();
  if (!cleaned) return 0;

  let normalized = cleaned;
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');
  if (hasComma && hasDot) {
    normalized = cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned.replace(/,/g, '');
  } else if (hasComma) {
    const parts = cleaned.split(',');
    normalized = parts.length === 2 && parts[1].length <= 2
      ? parts[0] + '.' + parts[1]
      : cleaned.replace(/,/g, '');
  }
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) return fallback;
  const num = Number(normalized);
  if (!Number.isFinite(num)) return fallback;
  return clampGrosze(Math.round(num * 100), fallback);
}

function formatPln(grosze, lang = 'pl') {
  const safe = Math.round(Number(grosze) || 0);
  const sign = safe < 0 ? '−' : '';
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / 100);
  const frac = pad2(abs % 100);
  if (lang === 'en') {
    return `${sign}${whole.toLocaleString('en-US')}.${frac} PLN`;
  }
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${sign}${grouped},${frac}\u00A0zł`;
}

function parseIsoDateUtc(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const utc = Date.UTC(y, mo - 1, d);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return { y, mo, d, utc };
}

function normalizeConfig(input = {}) {
  const amountGrosze = Object.hasOwn(input, 'amountGrosze')
    ? clampGrosze(input.amountGrosze, 1_500_001)
    : parsePlnToGrosze(input.amountPln ?? '15000.01', 1_500_001);
  const vatRate = VAT_RATES.includes(Number(input.vatRate)) ? Number(input.vatRate) : 23;
  const dir = input.dir === 'netToGross' ? 'netToGross' : 'grossToNet';
  const isB2B = input.isB2B === undefined ? true : Boolean(input.isB2B);
  const isAnnex15 = input.isAnnex15 === undefined ? true : Boolean(input.isAnnex15);
  const exemptionYear = Number(input.exemptionYear) === 2025 ? 2025 : 2026;
  const ytdNetGrosze = Object.hasOwn(input, 'ytdNetGrosze')
    ? clampGrosze(input.ytdNetGrosze, 0)
    : parsePlnToGrosze(input.ytdNetPln ?? '160000', 0);
  const midYearEnabled = Boolean(input.midYearEnabled);
  const parsedDate = parseIsoDateUtc(input.startDate);
  const startDate = parsedDate ? `${parsedDate.y}-${pad2(parsedDate.mo)}-${pad2(parsedDate.d)}` : `${exemptionYear}-01-01`;
  const excludedSector = Boolean(input.excludedSector);

  return {
    amountGrosze,
    vatRate,
    dir,
    isB2B,
    isAnnex15,
    exemptionYear,
    ytdNetGrosze,
    midYearEnabled,
    startDate,
    excludedSector
  };
}

function calculateVatSplit(amountGroszeInput, ratePctInput = 23, dirInput = 'grossToNet') {
  const amountGrosze = clampGrosze(amountGroszeInput, 0);
  const ratePct = VAT_RATES.includes(Number(ratePctInput)) ? Number(ratePctInput) : 23;
  const dir = dirInput === 'netToGross' ? 'netToGross' : 'grossToNet';

  let netGrosze = 0;
  let vatGrosze = 0;
  let grossGrosze = 0;

  if (dir === 'netToGross') {
    netGrosze = amountGrosze;
    vatGrosze = Math.round((netGrosze * ratePct) / 100);
    grossGrosze = netGrosze + vatGrosze;
  } else {
    grossGrosze = amountGrosze;
    netGrosze = Math.round((grossGrosze * 100) / (100 + ratePct));
    vatGrosze = grossGrosze - netGrosze;
  }

  return {
    ratePct,
    dir,
    netGrosze,
    vatGrosze,
    grossGrosze
  };
}

function evaluateMpp(grossGrosze, vatGrosze, isB2B, isAnnex15) {
  const over15k = grossGrosze > MPP_THRESHOLD_GROSZE;
  const b2b = Boolean(isB2B);
  const annex15 = Boolean(isAnnex15);
  const mandatory = over15k && b2b && annex15 && vatGrosze > 0;
  const voluntaryPossible = !mandatory && b2b && vatGrosze > 0;

  let status = 'not_applicable';
  if (mandatory) status = 'mandatory';
  else if (voluntaryPossible) status = 'voluntary';

  return {
    status,
    mandatory,
    voluntaryPossible,
    checks: {
      over15k,
      exact15k: grossGrosze === MPP_THRESHOLD_GROSZE,
      b2b,
      annex15,
      hasVat: vatGrosze > 0
    },
    thresholdGrosze: MPP_THRESHOLD_GROSZE
  };
}

function evaluateExemption(options = {}) {
  const year = Number(options.exemptionYear) === 2025 ? 2025 : 2026;
  const baseLimitGrosze = EXEMPTION_LIMITS_GROSZE[year];
  const ytdNetGrosze = clampGrosze(options.ytdNetGrosze, 0);
  const currentNetGrosze = clampGrosze(options.currentNetGrosze, 0);
  const midYearEnabled = Boolean(options.midYearEnabled);
  const excludedSector = Boolean(options.excludedSector);

  const yearStartUtc = Date.UTC(year, 0, 1);
  const yearEndUtc = Date.UTC(year, 11, 31);
  const nextYearStartUtc = Date.UTC(year + 1, 0, 1);
  const daysInYear = Math.round((nextYearStartUtc - yearStartUtc) / MS_PER_DAY);

  let activeDays = daysInYear;
  let effectiveLimitGrosze = baseLimitGrosze;
  let isProRata = false;

  if (midYearEnabled) {
    const parsed = parseIsoDateUtc(options.startDate);
    if (parsed) {
      if (parsed.utc > yearEndUtc) {
        activeDays = 0;
        effectiveLimitGrosze = 0;
        isProRata = true;
      } else if (parsed.utc > yearStartUtc) {
        activeDays = Math.round((yearEndUtc - parsed.utc) / MS_PER_DAY) + 1;
        effectiveLimitGrosze = Math.round((baseLimitGrosze * activeDays) / daysInYear);
        isProRata = true;
      }
    }
  }

  const projectedNetGrosze = ytdNetGrosze + currentNetGrosze;
  const headroomGrosze = effectiveLimitGrosze - projectedNetGrosze;
  const exceeded = excludedSector || projectedNetGrosze > effectiveLimitGrosze;
  const nearLimit = !exceeded && effectiveLimitGrosze > 0 && projectedNetGrosze >= Math.round(effectiveLimitGrosze * 0.85);
  const usagePct = effectiveLimitGrosze > 0
    ? Math.min(999, Math.round((projectedNetGrosze / effectiveLimitGrosze) * 1000) / 10)
    : (projectedNetGrosze > 0 ? 100 : 0);

  let status = 'ok';
  if (excludedSector) status = 'excluded_sector';
  else if (exceeded) status = 'exceeded';
  else if (nearLimit) status = 'near';

  return {
    year,
    baseLimitGrosze,
    effectiveLimitGrosze,
    daysInYear,
    activeDays,
    isProRata,
    excludedSector,
    ytdNetGrosze,
    currentNetGrosze,
    projectedNetGrosze,
    headroomGrosze,
    exceeded,
    nearLimit,
    usagePct,
    status
  };
}

function evaluatePlVat(input = {}) {
  const config = normalizeConfig(input);
  const vat = calculateVatSplit(config.amountGrosze, config.vatRate, config.dir);
  const mpp = evaluateMpp(vat.grossGrosze, vat.vatGrosze, config.isB2B, config.isAnnex15);
  const exemption = evaluateExemption({
    exemptionYear: config.exemptionYear,
    ytdNetGrosze: config.ytdNetGrosze,
    currentNetGrosze: vat.netGrosze,
    midYearEnabled: config.midYearEnabled,
    startDate: config.startDate,
    excludedSector: config.excludedSector
  });

  return {
    lawMeta: LAW_META,
    config,
    vat,
    mpp,
    exemption
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    VAT_RATES,
    EXEMPTION_LIMITS_GROSZE,
    MPP_THRESHOLD_GROSZE,
    MAX_GROSZE,
    isReviewOverdue,
    clampGrosze,
    parsePlnToGrosze,
    formatPln,
    parseIsoDateUtc,
    normalizeConfig,
    calculateVatSplit,
    evaluateMpp,
    evaluateExemption,
    evaluatePlVat
  };
}
