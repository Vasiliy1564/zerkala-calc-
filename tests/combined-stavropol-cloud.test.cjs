const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const base = '../app-android/combined-stavropol-v53/overrides/';
const app = require(base+'js/stavropol-pricing.js');
const site = require('../js/stavropol-pricing.js');
const tariffFile = fs.readFileSync(require.resolve('../app-update/tariffs.js'),'utf8');
let defaults;
vm.runInNewContext(tariffFile,{window:{MirrorReceiveCloudTariffs: t => defaults = t}});
const near = (a,b) => assert.ok(Math.abs(a-b)<0.001, a+' != '+b);

test('combined mirror engine matches the current Stavropol site at default cloud rates', () => {
  global.MirrorCloudTariffs = defaults;
  try {
    for(const shape of ['rect','rounded','arch','semicircle','oval','circle']){
      for(const light of [false,true]){
        const core={shape,width:750,height:1500,light,facet:'none'};
        for(const extra of [{},{frontLight:light},{heat:true},{clr:'tri'},{faceFrame:shape==='rect'?'gold':'none'},{install:true,deliveryPrice:500}]){
          const options={...core,...extra};
          near(app.calculate(options).total,site.calculate(options).total);
        }
      }
    }
    const rect={shape:'rect',width:750,height:1500,light:true};
    near(app.calculate({...rect,faceFrame:'gold'}).total-app.calculate(rect).total,4.5*450);
    near(app.calculate({...rect,faceFrame:'black'}).total-app.calculate(rect).total,4.5*300);
  } finally { delete global.MirrorCloudTariffs; }
});
test('combined app honors cloud sheet, edge and markup without changing shelf view',()=>{
  const base={shape:'rect',width:750,height:1500,light:true};
  global.MirrorCloudTariffs=defaults; const before=app.calculate(base);
  global.MirrorCloudTariffs={...defaults,version:defaults.version+1,sheet:1850,edge:175,lightMultiplier:2.3};
  try {
    const after=app.calculate(base);
    near(after.glassCost,1.125*1850); near(after.edgeCost,4.5*175);
    near(after.productionCost,(after.glassCost+after.edgeCost)*2.3+after.ledCost);
    assert.notEqual(after.total,before.total);
    const html=fs.readFileSync(require.resolve(basePath()),'utf8');
    assert.match(html,/src="glass-shelves\.html"/);
    assert.match(html,/js\/cloud-tariffs\.js\?v=2/);
  } finally { delete global.MirrorCloudTariffs; }
});
function basePath(){return '../app-android/combined-stavropol-v53/overrides/index.html';}
test('cloud refresh is scheduled in foreground and validates offline cached prices',()=>{
  const code=fs.readFileSync(require.resolve(base+'js/cloud-tariffs.js'),'utf8');
  let scheduled, count=0, saved;
  const w={localStorage:{getItem:()=>null,setItem:(key,value)=>saved=JSON.parse(value)},
    setInterval:(fn,delay)=>{assert.equal(delay,60000);scheduled=fn;},
    setTimeout:()=>1,clearTimeout:()=>{},addEventListener:()=>{}};
  const d={readyState:'complete',hidden:false,getElementById:()=>null,
    createElement:()=>({remove:()=>{}}),head:{appendChild:()=>count++},addEventListener:()=>{}};
  let now=100000;
  vm.runInNewContext(code,{window:w,document:d,Date:{now:()=>now}});
  assert.equal(count,1);
  w.MirrorReceiveCloudTariffs({...defaults,version:defaults.version+1,sheet:1800});
  assert.equal(w.MirrorCloudTariffs.sheet,1800);
  assert.equal(saved.sheet,1800);
  now+=60001; scheduled();assert.equal(count,2);
  w.MirrorReceiveCloudTariffs({...defaults,sheet:100});
  assert.equal(w.MirrorCloudTariffs.sheet,1800);
  now+=60001;d.hidden=true;scheduled();assert.equal(count,2);
});
