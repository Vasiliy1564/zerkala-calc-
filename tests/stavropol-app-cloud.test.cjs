const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const base='../app-android/combined-stavropol-v53/overrides/';
const source=fs.readFileSync(require.resolve(base+'js/cloud-tariffs.js'),'utf8');
const pricingSource=fs.readFileSync(require.resolve(base+'js/stavropol-pricing.js'),'utf8');
const tariffSource=fs.readFileSync(require.resolve('../app-update/tariffs.js'),'utf8');
function app(opts={}){
 const nodes={}, events={}, labels=[], storage=opts.storage||new Map();
 let requested=0,callback=0;
 function node(){return {style:{},setAttribute(){},removeAttribute(k){delete this[k]},remove(){},prepend(n){nodes[n.id]=n;}}}
 nodes['quote-form']=node();
 const d={getElementById:k=>nodes[k]||null,createElement:node,querySelectorAll:()=>labels,
  head:{appendChild(n){requested++;}},readyState:'complete',hidden:false,addEventListener(k,f){events[k]=f;}};
 const w={navigator:{onLine:!opts.offline},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  addEventListener(k,f){events[k]=f},setTimeout(){return 1},clearTimeout(){},setInterval(){},
  calculateMirrorInPlace(){callback++},MirrorAppBuild:{packageName:'ru.zerkalopro.stavropolcalculator.v53',versionCode:700,versionName:'7.0'}};
 const ctx=vm.createContext({window:w,document:d,Date,JSON,Number,Object,Array,console});
 vm.runInContext(source,ctx);vm.runInContext(pricingSource,ctx);
 return {w,d,ctx,storage,events,nodes,requested:()=>requested,callback:()=>callback};
}
test('Combined app starts and calculates offline, then keeps last validated cloud frame and mirror rates',()=>{
 const first=app({offline:true});
 assert.equal(first.requested(),0);
 assert.equal(first.w.MirrorCloudTariffs.sheet,1650);
 const calc=first.w.MirrorStavropolPricing.calculate;
 const o={shape:'rect',width:800,height:1800,light:true,faceFrame:'gold'};
 assert.equal(calc(o).faceFrameCost,2340);
 first.w.navigator.onLine=true;first.events.online();assert.equal(first.requested(),1);
 const current=first.w.MirrorCloudTariffs;
 first.w.MirrorReceiveCloudTariffs({...current,version:current.version+1,sheet:1750,faceFrameRates:{...current.faceFrameRates,gold:500}});
 assert.equal(calc(o).faceFrameCost,2600);
 assert.equal(calc(o).glassCost,2520);
 const second=app({offline:true,storage:first.storage});
 assert.equal(second.w.MirrorCloudTariffs.sheet,1750);
 assert.equal(second.w.MirrorStavropolPricing.calculate(o).faceFrameCost,2600);
 second.w.MirrorReceiveCloudTariffs({...current,version:current.version-1});
 assert.equal(second.w.MirrorCloudTariffs.sheet,1750);
 second.w.MirrorReceiveCloudTariffs({...current,version:current.version+2,faceFrameRates:{gold:1}});
 assert.equal(second.w.MirrorCloudTariffs.sheet,1750);
});
test('Cloud release check only offers newer APKs from the approved release path and package',()=>{
 const a=app();vm.runInContext(tariffSource,a.ctx);assert.equal(a.nodes['cloud-apk-release'].hidden,true);
 const current=a.w.MirrorCloudTariffs;
 const release={packageName:'ru.zerkalopro.stavropolcalculator.v53',versionCode:701,versionName:'7.1',url:'https://zerkalo-pro-stavropol.ru/app-update/releases/stavropol-7.1.apk'};
 a.w.MirrorReceiveCloudTariffs({...current,version:current.version+1,release});
 assert.equal(a.nodes['cloud-apk-release'].hidden,false);
 assert.equal(a.nodes['cloud-apk-release'].href,release.url);
 a.w.MirrorReceiveCloudTariffs({...current,version:current.version+2,release:{...release,url:'https://example.com/evil.apk'}});
 assert.equal(a.nodes['cloud-apk-release'].hidden,true);
 a.w.MirrorReceiveCloudTariffs({...current,version:current.version+3,release:{...release,versionCode:700}});
 assert.equal(a.nodes['cloud-apk-release'].hidden,true);
});
