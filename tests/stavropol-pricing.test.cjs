const { test } = require('node:test');
const assert = require('node:assert/strict');
const pricing = require('../js/stavropol-pricing.js');
const orders = require('../js/order-pricing.js');

test('200 × 100 cm black framed mirror: LED profile follows all 6 metres at 300 ₽/m', () => {
  const options = { shape: 'rect', width: 1000, height: 2000, light: true, faceFrame: 'black' };
  const plain = pricing.calculate(options);
  const profiled = pricing.calculate({ ...options, ledProfile: true });
  assert.equal(plain.total, 13770);
  assert.equal(profiled.perimeter, 6);
  assert.equal(profiled.total - plain.total, 1800);
  assert.equal(profiled.total, 15570);
  const old = { total: 15270, rows: [{ key: 'mirror', sale: 15270 }], mirror: { ...options, ledProfile: true, ledProfileTariffVersion: 1 } };
  const refreshed = orders.refreshServices(old);
  assert.equal(refreshed.total, 15570);
  assert.equal(orders.refreshServices(refreshed).total, 15570);
});

test('160 × 60 cm polished rectangle: 100% without light, 150% with light', () => {
  const mirror = { shape: 'rect', width: 600, height: 1600, facet: 'none', leadTime: 'express' };
  assert.equal(Math.round(pricing.calculate({ ...mirror, light: false }).total), 4852);
  assert.equal(Math.round(pricing.calculate({ ...mirror, light: true }).total), 8390);
});

test('two rectangular pieces keep their existing unlit coefficient', () => {
  const mirror={shape:'double',width:600,height:800,height2:800,facet:'none',leadTime:'express'};
  const cost=0.96*1650+4.4*150;
  const factor=1.06*1.02*(1+2000/16469.75);
  assert.ok(Math.abs(pricing.calculate({...mirror,light:false}).total-cost*1.8*factor)<1e-8);
});

test('rounded and shaped glass use 115% unlit and 160% lit without a second 15%', () => {
  const cost = 0.96 * 1650 + 4.4 * 150;
  const extras = 700 + 500 + 500 + 3 * 50 + 300;
  for (const shape of ['rounded', 'oval']) {
    const mirror = { shape, width: 600, height: 1600, facet: 'none', leadTime: 'express' };
    const shapeCost = cost + (shape === 'oval' ? 4.4 * 95 : 0);
    assert.ok(Math.abs(pricing.calculate({ ...mirror, light: false }).total - shapeCost * 2.15 * 1.06 * 1.02) < 1e-8);
    assert.ok(Math.abs(pricing.calculate({ ...mirror, light: true }).total - (shapeCost * 2.6 + extras) * 1.06 * 1.02) < 1e-8);
    const installed = pricing.calculate({ ...mirror, light: true, install: true, deliveryPrice: 700 });
    assert.ok(Math.abs(installed.total - pricing.calculate({ ...mirror, light: true }).total - (2500 * 1.06 * 1.02 + 700)) < 1e-8);
  }
});
