import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v002');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="pl"[^>]*\bdata-region="PL"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msGrossVal"/);
  assert.match(html, /id="msVatVal"/);
  assert.match(html, /id="msMppVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual pl + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const plKeys = Object.keys(messages.pl).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, plKeys);
  assert.deepStrictEqual(zhKeys, plKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.pl[field], `Missing pl.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.pl[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM statutory regression guards: 0% VAT rate, strict >15,000.00 PLN MPP cliff, and Art. 113 2026 240k PLN limit', () => {
  // Statutory 0% VAT rate (export / WDT): VAT=0, gross=net, MPP not applicable
  const zeroRate = calc.computePlVatSplit({
    ...BASE_DEFAULTS,
    amountPln: '20000.00',
    calcDirection: 'netToGross',
    vatRatePct: '0',
    isB2B: 'yes',
    isAnnex15: 'yes'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(zeroRate.ok, true);
  assert.equal(zeroRate.vatRateNum, 0);
  assert.equal(zeroRate.netGrosze, 2000000);
  assert.equal(zeroRate.vatGrosze, 0);
  assert.equal(zeroRate.grossGrosze, 2000000);
  assert.equal(zeroRate.mppMandatory, false);
  assert.equal(zeroRate.mppVoluntary, false);

  // Strict > 15,000.00 PLN MPP boundary
  const at15k = calc.computePlVatSplit({ ...BASE_DEFAULTS, amountPln: '15000.00', calcDirection: 'grossToNet' }, { evaluationDate: '2026-06-01' });
  assert.equal(at15k.exact15k, true);
  assert.equal(at15k.over15k, false);
  assert.equal(at15k.mppMandatory, false);
  assert.equal(at15k.mppVoluntary, true);

  const over15k = calc.computePlVatSplit({ ...BASE_DEFAULTS, amountPln: '15000.01', calcDirection: 'grossToNet' }, { evaluationDate: '2026-06-01' });
  assert.equal(over15k.over15k, true);
  assert.equal(over15k.mppMandatory, true);
  assert.equal(over15k.mppVoluntary, false);

  // Art. 113 2026 PLN 240,000 limit vs 2025 PLN 200,000 limit
  const y2026 = calc.computePlVatSplit({ ...BASE_DEFAULTS, exemptionYear: '2026', ytdNetPln: '220000.00', amountPln: '20000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(y2026.effectiveExemptionLimitGrosze, 24000000);
  assert.equal(y2026.exemptionExceeded, false);
  const y2025 = calc.computePlVatSplit({ ...BASE_DEFAULTS, exemptionYear: '2025', ytdNetPln: '190000.00', amountPln: '20000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(y2025.effectiveExemptionLimitGrosze, 20000000);
  assert.equal(y2025.exemptionExceeded, true);
});

test('All 34 independent-hand-calculation Oracles match BOTH computePlVatSplit AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computePlVatSplit(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects negatives, grouped/3-decimal PLN, over-max, bad activeDays, and out-of-window dates', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, amountPln: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, amountPln: '20,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, amountPln: '20000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, amountPln: '1000000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, ytdNetPln: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, ytdNetPln: '160,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, activeDays: '0' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, activeDays: '366' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vatRatePct: '7' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2024-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computePlVatSplit(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('pl-vat-split', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/pl-vat-split/');
  assert.equal(shell.getCleanShareUrl('pl-vat-split', { protocol: 'https:', origin: 'https://example.test', pathname: '/pl-vat-split/' }), 'https://example.test/pl-vat-split/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, amountPln: '-5.00' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computePlVatSplit(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
