const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const pricing = require('../app-android/stavropol/overrides/js/stavropol-pricing.js');
const { discountedQuote } = require('../app-android/stavropol/overrides/js/owner-discount.js');

test('default polishing does not add a facet surcharge to an 180 × 80 lit mirror', () => {
  const main = readFileSync(require.resolve('../app-android/stavropol/overrides/js/main.js'), 'utf8');
  assert.match(main, /edge: 'polish'/);
  assert.match(main, /facet:mirrorOptions\.facet==='0'\?'none':mirrorOptions\.facet/);
  global.MirrorEvoProfile = { charge: () => 0 };
  assert.equal(Math.round(pricing.calculate({
    shape: 'rect', width: 800, height: 1800, material: 'silver', light: true,
    leadTime: 'express', facet: 'none'
  }).total), 11900);
});

test('discounted app quote updates the 70% prepayment and 30% balance', () => {
  const quote = 'Кромка: полировка.\nИтоговая стоимость: 11 612 ₽.\nПредоплата 70%: 8 128 ₽.\nОстаток 30%: 3 484 ₽.';
  const actual = discountedQuote(quote, 10);
  assert.match(actual, /Итоговая стоимость: 10\s451 ₽/);
  assert.match(actual, /Предоплата 70%: 7\s316 ₽/);
  assert.match(actual, /Остаток 30%: 3\s135 ₽/);
  assert.match(actual, /Кромка: полировка/);
});
