const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('SPb rectangular tariffs stay fixed; rounded and shaped tariffs use 2.15/2.60',()=>{
  for(const path of ['js/supplier-pricing.js','app-kalk/js/supplier-pricing.js','app-android/kalkulyator/assets/js/supplier-pricing.js']){
    const ctx=vm.createContext({});
    vm.runInContext(fs.readFileSync(path,'utf8'),ctx);
    const markup=ctx.MirrorSupplierPricing.markup;
    for(const shape of ['rect','double']){
      assert.equal(1+markup(false,shape),2,path);
      assert.equal(1+markup(true,shape),2.5,path);
    }
    for(const shape of ['rounded','circle','oval','capsule','arch','semicircle','semidouble','curved']){
      assert.equal(1+markup(false,shape),2.15,`${path}: ${shape}`);
      assert.equal(1+markup(true,shape),2.6,`${path}: ${shape}`);
    }
  }
});

test('Stavropol site and Android override agree, and delivery is outside markup',()=>{
  const site=require('../js/stavropol-pricing.js');
  const app=require('../app-android/stavropol/overrides/js/stavropol-pricing.js');
  global.MirrorEvoProfile=require('../js/evo-profile.js');
  for(const shape of ['rect','double','rounded','circle','oval','capsule','semicircle','semidouble']){
    for(const light of [false,true]){
      const input={shape,width:800,height:1400,height2:600,light,leadTime:'express',deliveryPrice:700};
      const a=site.calculate(input),b=app.calculate(input);
      assert.ok(Math.abs((b.total-a.total)-(light?global.MirrorEvoProfile.charge(shape,800,1400,600,true):0))<1e-8,shape);
      assert.ok(Math.abs(site.calculate({...input,deliveryPrice:1000}).total-a.total-300)<1e-8,shape);
      assert.ok(Math.abs(app.calculate({...input,deliveryPrice:1000}).total-b.total-300)<1e-8,shape);
    }
  }
});
