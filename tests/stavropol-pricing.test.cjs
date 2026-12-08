const {test}=require('node:test');
const assert=require('node:assert/strict');
const p=require('../js/stavropol-pricing.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<0.02,`${a} != ${b}`);
test('222 × 140 cm faceted mirror uses 130% on sheet and treatment, LED and frame by metre',()=>{
 const o={shape:'rect',width:1400,height:2220,light:true,facet:'20'};
 const r=p.calculate(o);
 near(r.total,18090.46);
 near(r.glassCost,5128.2);near(r.edgeCost,1448);near(r.ledCost,2313.6);near(r.angleCharge,651.6);
 near(p.calculate({...o,facet:'15'}).total-r.total,-7.24*50*2.3);
 near(p.calculate({...o,frontLight:true}).total-r.total,3.108*1600);
});
test('170 × 80 arch: grind only, tricolour and heating add three switches',()=>{
 const base={shape:'arch',width:800,height:1700,light:true,facet:'none',clr:'tri',heat:true};
 const r=p.calculate(base);
 assert.equal(Math.round(r.total),11930);
 near(r.edgeCost,5*80);
 near(r.ledCost,r.perimeter*440+800+3*500);
 near(p.calculate({...base,facet:'20'}).total,r.total);
 near(p.calculate({...base,aluFrame:true}).total-r.total,r.perimeter*90);
});
test('heating boundary, glue and independent services',()=>{
 const o={shape:'rect',width:600,height:1100,light:true,facet:'none'};
 near(p.calculate({...o,heat:true}).total-p.calculate(o).total,1500);
 // The heating element includes a separate 500 ₽ button when LED is present.
 near(p.calculate({...o,height:1101,heat:true}).total-p.calculate({...o,height:1101}).total,2000);
 const noLight={shape:'rect',width:600,light:false,facet:'none'};
 // The 500 ₽ heating button is separate from the 1 000/1 500 ₽ heater.
 near(p.calculate({...noLight,height:1100,heat:true}).total-p.calculate({...noLight,height:1100}).total,1500);
 near(p.calculate({...noLight,height:1101,heat:true}).total-p.calculate({...noLight,height:1101}).total,2000);
 const plain={shape:'rect',width:1400,height:2220,light:false,mountMethod:'glue'};
 assert.equal(p.calculate(plain).aluFrame,false);
 near(p.calculate({...plain,install:true}).total-p.calculate(plain).total,3.108*1300);
 near(p.calculate({...plain,deliveryPrice:500}).total-p.calculate(plain).total,500);
});
