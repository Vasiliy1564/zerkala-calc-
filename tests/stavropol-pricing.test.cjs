const { test } = require('node:test');
const assert = require('node:assert/strict');
const pricing = require('../js/stavropol-pricing.js');

test('160 × 60 cm polished rectangle: 100% without light, 150% with light', () => {
  const mirror = { shape: 'rect', width: 600, height: 1600, facet: 'none', leadTime: 'express' };
  assert.equal(Math.round(pricing.calculate({ ...mirror, light: false }).total), 5057);
  assert.equal(Math.round(pricing.calculate({ ...mirror, light: true }).total), 8528);
});

test('two rectangular pieces keep their existing unlit coefficient', () => {
  const mirror={shape:'double',width:600,height:800,height2:800,facet:'none',leadTime:'express'};
  const cost=0.96*1650+4.4*150;
  const factor=1.06*(1+2000/16469.75);
  assert.ok(Math.abs(pricing.calculate({...mirror,light:false}).total-(cost*1.8*factor+300))<1e-8);
});

test('rounded and shaped glass use 110% unlit and 160% lit', () => {
  const cost = 0.96 * 1650 + 4.4 * 150;
  const extras = 700 + 500 + 500 + 3 * 50 + 300;
  for (const shape of ['rounded', 'oval']) {
    const mirror = { shape, width: 600, height: 1600, facet: 'none', leadTime: 'express' };
    const shapeCost = cost + (shape === 'oval' ? 4.4 * 95 : 0);
    assert.ok(Math.abs(pricing.calculate({ ...mirror, light: false }).total - (cost * 2.1 * 1.06 + 300)) < 1e-8);
    assert.ok(Math.abs(pricing.calculate({ ...mirror, light: true }).total - ((shapeCost * 2.6 + extras - 150) * 1.06 * 1.02 + 300)) < 1e-8);
    const installed = pricing.calculate({ ...mirror, light: true, install: true, deliveryPrice: 700 });
    assert.ok(Math.abs(installed.total - pricing.calculate({ ...mirror, light: true }).total - (2500 * 1.06 * 1.02 + 700)) < 1e-8);
  }
});

test('90 cm circle and mounting thresholds; glue and manual frame exclusion', () => {
  const circle={shape:'circle',width:900,height:900,light:false,leadTime:'express'};
  assert.equal(Math.round(pricing.calculate(circle).total),4477);
  assert.equal(pricing.calculate(circle).fasteners,2);
  assert.equal(pricing.calculate({...circle,mountMethod:'glue'}).fasteners,0);
  for(const [width,height,expected] of [[1200,1000,2],[1250,1000,3],[1500,1000,3],[1600,1000,4]]) {
    assert.equal(pricing.calculate({shape:'rect',width,height,light:false,leadTime:'express'}).fasteners,expected);
  }
  const large={shape:'rect',width:1200,height:2000,light:false,leadTime:'express'};
  assert.equal(pricing.calculate(large).aluFrame,true);
  assert.equal(pricing.calculate({...large,omitAluFrame:true}).aluFrame,false);
  const glued=pricing.calculate({...large,mountMethod:'glue'});
  assert.equal(glued.aluFrame,false);
  assert.equal(glued.fastenerCharge,0);
  const rect=pricing.calculate({shape:'rect',width:900,height:900,light:false});
  const shaped=pricing.calculate(circle);
  assert.ok(shaped.total>rect.total);
  const double=pricing.calculate({shape:'double',width:900,height:450,height2:450,light:false});
  assert.ok(double.total>rect.total);
});
