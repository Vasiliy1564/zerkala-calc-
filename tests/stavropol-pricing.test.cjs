const { test } = require('node:test');
const assert = require('node:assert/strict');
const pricing = require('../js/stavropol-pricing.js');

test('160 × 60 cm polished rectangle: 100% without light, 150% with light', () => {
  const mirror = { shape: 'rect', width: 600, height: 1600, facet: 'none', leadTime: 'express' };
  assert.equal(Math.round(pricing.calculate({ ...mirror, light: false }).total), 4852);
  assert.equal(Math.round(pricing.calculate({ ...mirror, light: true }).total), 8390);
});

test('other shapes retain their existing unlit markup', () => {
  const mirror = { shape: 'rounded', width: 600, height: 1600, facet: 'none', leadTime: 'express' };
  const actual = pricing.calculate({ ...mirror, light: false }).total;
  const base = (0.96 * 1650 + 4.4 * 150) * 1.8 * 1.06 * 1.02 * 1.15;
  assert.equal(Math.round(actual), Math.round(base));
});
