const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function engine(base=''){
 const ctx=vm.createContext({});
 for(const file of ['supplier-pricing','order-pricing','quote-details'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',base,'js',file+'.js'),'utf8').replace('(function(){','(function(){'),ctx.window?ctx:Object.assign(ctx,{window:ctx}));
 return ctx;
}
const ctx=engine();ctx.MirrorSize={dimensions:s=>s};
const P=ctx.MirrorSupplierPricing,O=ctx.MirrorOrderPricing;
function close(a,b){assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);}
function oldSelection(m={}){
 return {total:11654.4,mirror:Object.assign({shape:'rect',name:'Прямоугольник',width:1200,height:1400,height2:0,size:'140 × 120 см',material:'silver',materialLabel:'Серебро',edge:'polish',edgeLabel:'полировка',mirrorOptions:{machine:'auto'},light:true,lightSurcharge:400,reinf:'none',faceFrame:'none',install:false,delivery:false,supplierTariffVersion:2},m),rows:[{key:'mirror',sale:11154.4,cost:null,expense:'mirror'},{key:'purchase-trip',sale:500,cost:500},{key:'customer-delivery',sale:0,cost:null,expense:'delivery'},{key:'installation',sale:0,cost:null,expense:'install'}]};
}
test('mandatory rear frame: small mirror and 250 cm boundary',()=>{
 close(P.rearProfile('none','rect',1200,1400).cost,884);
 close(P.rearProfile('tube','rect',1000,2500).cost,1190);
 close(P.rearProfile('angle','rect',1000,2501).cost,2590.74);
 assert.equal(P.reinforcementKind('angle','rect',2501,1000),'tube');
 assert.equal(P.reinforcementKind('none','circle',600,0),'angle');
});
test('mandatory mounts: 2 through 170 cm, 4 above; circle and two parts',()=>{
 assert.equal(P.rearMounts('rect',600,1699).cost,260);
 assert.equal(P.rearMounts('rect',600,1700).count,2);
 assert.equal(P.rearMounts('rect',600,1701).cost,520);
 assert.equal(P.rearMounts('circle',1800,600).count,4);
 assert.equal(P.rearMounts('double',600,900,900).count,4);
});
test('frame sale uses actual metres; procurement keeps whole 2.7 m bars',()=>{
 for(const color of ['black','white'])close(P.faceFrame('rect',1200,1400,0,color).cost,1560);
 const gold=P.faceFrame('rect',1200,1400,0,'gold');close(gold.cost,2080);assert.equal(gold.stock.bars,2);close(gold.stock.metres,5.4);
 close(P.faceFrame('double',1200,1400,600,'black').cost,2640);
 assert.equal(P.faceFrame('rect',1200,1400,0,'none').cost,0);
});
test('Stavropol delivery starts at 500 ₽ and then follows 30 ₽ per km',()=>{
 for(const installed of [false,true]){
  assert.equal(O.deliveryPrice(1400,0,true,installed),500);
  assert.equal(O.deliveryPrice(1400,35,true,installed),1050);
  assert.equal(O.deliveryPrice(1400,null,true,installed),500);
  assert.equal(O.deliveryPrice(1400,35,false,installed),0);
 }
});
test('Stavropol site and owner app use the same pricing engine',()=>{
 const web=fs.readFileSync(path.join(__dirname,'../js/stavropol-pricing.js'),'utf8');
 const app=fs.readFileSync(path.join(__dirname,'../app-android/stavropol/overrides/js/stavropol-pricing.js'),'utf8');
 assert.equal(app,web);
});
