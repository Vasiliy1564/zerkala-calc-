const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const pricing = require('../app-android/stavropol/overrides/js/stavropol-pricing.js');
const { discountedQuote } = require('../app-android/stavropol/overrides/js/owner-discount.js');

test('default polishing does not add a facet surcharge to an 180 × 80 lit mirror', () => {
  const main = readFileSync(require.resolve('../app-android/stavropol/overrides/js/main.js'), 'utf8');
  assert.match(main, /edge: 'polish'/);
  assert.match(main, /state\.edge\.includes\('grind'\)\?'grind':'none'/);
  global.MirrorEvoProfile = { charge: () => 0 };
  assert.equal(Math.round(pricing.calculate({
    shape: 'rect', width: 800, height: 1800, material: 'silver', light: true,
    leadTime: 'express', facet: 'none'
  }).total), 10790);
});

test('discounted app quote updates the 70% prepayment and 30% balance', () => {
  const quote = 'Кромка: полировка.\nИтоговая стоимость: 11 612 ₽.\nПредоплата 70%: 8 128 ₽.\nОстаток 30%: 3 484 ₽.';
  const actual = discountedQuote(quote, 10);
  assert.match(actual, /Итоговая стоимость: 10\s451 ₽/);
  assert.match(actual, /Предоплата 70%: 7\s316 ₽/);
  assert.match(actual, /Остаток 30%: 3\s135 ₽/);
  assert.match(actual, /Кромка: полировка/);
});


test('Android applies curved surcharge to mirror sheet only',()=>{
 const o={shape:'rounded',width:700,height:1900,light:true,facet:'grind'};
 const r=pricing.calculate(o);
 assert.ok(Math.abs(r.glassCost-r.area*r.supplierRate*1.12)<0.01);
 assert.ok(Math.abs(r.edgeCost-r.edgePerimeter*150)<0.01);
 assert.ok(Math.abs(r.productionCost-(r.glassCost+r.edgeCost)*2.5-r.ledCost)<0.01);
 const unlit=pricing.calculate({...o,light:false});
 assert.ok(Math.abs(unlit.productionCost-(unlit.glassCost+unlit.edgeCost)*2-unlit.mountCharge)<0.01);
 const straight=pricing.calculate({...o,shape:'rect'});
 assert.ok(Math.abs(straight.glassCost-straight.area*straight.supplierRate)<0.01);
});

 test('Combined app mirror calculator uses 1650 / 150, 12% sheet surcharge and correct markups',()=>{
 const p=require('../app-android/combined-stavropol-v53/overrides/js/stavropol-pricing.js');
 for(const shape of ['rect','arch','rounded'])for(const light of [false,true]){
  const r=p.calculate({shape,width:800,height:1800,light,facet:'none'});
  assert.ok(Math.abs(r.glassCost-r.area*1650*(shape==='rect'?1:1.12))<0.01);
  assert.ok(Math.abs(r.edgeCost-r.edgePerimeter*150)<0.01);
  assert.ok(Math.abs(r.productionCost-(r.glassCost+r.edgeCost)*(light?2.5:2)-r.ledCost-r.mountCharge)<0.01);
 }
});

test('Combined app sells all 14 face frames at exact site price per metre',()=>{
 const p=require('../app-android/combined-stavropol-v53/overrides/js/stavropol-pricing.js');
 const site=require('../js/stavropol-pricing.js');
 assert.deepEqual(p.faceFrames,site.faceFrames);
 assert.equal(Object.keys(p.faceFrames).length,14);
 const html=readFileSync(require.resolve('../app-android/combined-stavropol-v53/overrides/index.html'),'utf8');
 for(const [color,frame] of Object.entries(p.faceFrames)){
  assert.ok(html.includes('name="face-frame" type="radio" value="'+color+'"'));
  for(const light of [false,true]){
   const o={shape:'rect',width:800,height:1800,light,facet:'none'};
   const base=p.calculate(o), result=p.calculate({...o,faceFrame:color});
   assert.ok(Math.abs(result.faceFrameCost-5.2*frame.rate)<0.001);
   assert.ok(Math.abs(result.total-base.total-result.faceFrameCost)<0.001);
  }
 }
 assert.throws(()=>p.calculate({shape:'arch',width:800,height:1800,faceFrame:'gold'}));
 assert.throws(()=>p.calculate({shape:'rect',width:800,height:1800,faceFrame:'unknown'}));
});
