const {test}=require('node:test');
const assert=require('node:assert/strict');
const p=require('../js/stavropol-pricing.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<0.02,`${a} != ${b}`);
test('222 × 140 cm faceted mirror uses 150% on sheet and treatment, LED and frame by metre',()=>{
 const o={shape:'rect',width:1400,height:2220,light:true,facet:'20'};
 const r=p.calculate(o);
 near(r.total,19992.1);
 near(r.glassCost,5128.2);near(r.edgeCost,1448);near(r.ledCost,2900);near(r.angleCharge,651.6);
 near(p.calculate({...o,facet:'15'}).total-r.total,-7.24*50*2.5);
 near(p.calculate({...o,frontLight:true}).total-r.total,3.108*2000);
});
test('170 × 80 arch: tricolour uses one 5 m roll and one color button; heater has its own button',()=>{
 const base={shape:'arch',width:800,height:1700,light:true,facet:'none',clr:'tri',heat:true};
 const r=p.calculate(base);
 assert.equal(Math.round(r.total),14258);
 near(r.edgeCost,5*150);
 near(r.ledCost,2400+800+2*700);
 near(p.calculate({...base,facet:'20'}).total,r.total);
 near(p.calculate({...base,aluFrame:true}).total-r.total,r.perimeter*90);
});
test('heating boundary, glue and independent services',()=>{
 const o={shape:'rect',width:600,height:1100,light:true,facet:'none'};
 near(p.calculate({...o,heat:true}).total-p.calculate(o).total,1700);
 // Heating adds its own 700 ₽ button in addition to the 1 500 ₽ heater.
 near(p.calculate({...o,height:1101,heat:true}).total-p.calculate({...o,height:1101}).total,2200);
 const plain={shape:'rect',width:1400,height:2220,light:false,mountMethod:'glue'};
 assert.equal(p.calculate(plain).aluFrame,false);
 near(p.calculate({...plain,install:true}).total-p.calculate(plain).total,3.108*1300);
 near(p.calculate({...plain,deliveryPrice:500}).total-p.calculate(plain).total,500);
});

test('oversized sheet trip fee is one-time, facet-only, and silent',()=>{
 const o={shape:'rect',width:800,height:2600,light:false,facet:'10',frameDisabled:true,install:false};
 const extras=r=>r.total-r.productionCost*r.serviceFactor-r.procurement-r.delivery-r.installation;
 const faceted=p.calculate(o),plain=p.calculate({...o,facet:'none'});
 near(extras(faceted)-extras(plain),700);
 const boundary={...o,height:2500};
 near(extras(p.calculate(boundary))-extras(p.calculate({...boundary,facet:'none'})),0);
 assert.equal(Object.prototype.hasOwnProperty.call(faceted,'facetTripCost'),false);
});

test('face frame is an exact per-metre surcharge, with no change to mirror base price',()=>{
 for(const size of [[600,1800],[600,900],[800,700]])for(const light of [false,true])for(const heat of [false,true]){
  const o={shape:'rect',width:size[0],height:size[1],light,facet:'none',clr:'warm',heat,install:false};
  const plain=p.calculate({...o,faceFrame:'none'});
  for(const [color,rate] of [["white",400],["black",400],["gold",450],["aluminum",300],["silver",400],["bronze",450],["champagne",450],["chocolate",400],["telegrey1",400],["telegrey2",400],["telegrey4",400],["concrete557",550],["concrete558",550],["concrete3",550]]){
   const framed=p.calculate({...o,faceFrame:color});
   near(framed.faceFrameCost,plain.perimeter*rate);
   near(framed.total-plain.total,plain.perimeter*rate);
   near(framed.edgeCost,plain.edgeCost);
   near(framed.frameParityAdjustment,0);
  }
 }
});

test('180 × 80 cm lit rectangle uses 150% on glass and polishing, with two LED rolls',()=>{
 const o={shape:'rect',width:800,height:1800,light:true,ctrl:'wave',clr:'warm'};
 const r=p.calculate(o);
 near(r.glassCost+r.edgeCost,3156);
 near(r.ledCost,2900);
 near(r.total,10790);
 near(p.calculate({...o,frontLight:true}).total-r.total,2880);
});


test('curved cutting adds 12% to raw mirror sheet only; rectangle and two rectangles remain unchanged',()=>{
 for(const shape of ['rect','double','rounded','arch','circle','oval','capsule','semicircle','semidouble']){
  const o={shape,width:800,height:1600,height2:600,light:false,facet:'grind'};
  for(const light of [false,true])for(const large of [false,true]){
   const input={...o,light,width:large?1800:800,height:large?1800:1600};
   const r=p.calculate(input),curved=shape!=='rect'&&shape!=='double';
   near(r.glassCost,r.area*r.supplierRate*(curved?1.12:1));
   near(r.edgeCost,r.edgePerimeter*150);
   near(r.productionCost,(r.glassCost+r.edgeCost)*(light?2.5:2)+r.ledCost+r.mountCharge);
  }
 }
});
