/* Stavropol customer pricing. Dimensions are millimetres; amounts are roubles. */
(function(root){
'use strict';
var STAS={long:2500,short:1600,glass:1650,edge:150,days:7};
var MAXIM={long:3200,short:2000,glass:1650,edge:150,days:10};
var FACE_FRAMES={"white":{"title":"Белая","label":"белая матовая","color":"#f7f7f4","rate":400},"black":{"title":"Чёрная","label":"чёрная матовая","color":"#171717","rate":400},"gold":{"title":"Золото 502Л","label":"золото глянец","color":"#c5a34d","rate":450},"aluminum":{"title":"Алюминий 500","label":"натуральный алюминий","color":"#b9bec4","rate":300},"silver":{"title":"Серебро матовое 501Л","label":"серебро матовое","color":"#aeb3b7","rate":400},"bronze":{"title":"Бронза 504Л","label":"бронза","color":"#9a8054","rate":450},"champagne":{"title":"Шампань 542Л","label":"шампань","color":"#d4c6a4","rate":450},"chocolate":{"title":"Шоколад 503","label":"шоколад","color":"#584034","rate":400},"telegrey1":{"title":"Телегрей 1","label":"Телегрей 1","color":"#8d9295","rate":400},"telegrey2":{"title":"Телегрей 2","label":"Телегрей 2","color":"#787c80","rate":400},"telegrey4":{"title":"Телегрей 4","label":"Телегрей 4","color":"#c8c8c7","rate":400},"concrete557":{"title":"Бетон 557","label":"бетон 557","color":"#aaa9a4","rate":550},"concrete558":{"title":"Бетон 558","label":"бетон 558","color":"#d1d0ca","rate":550},"concrete3":{"title":"Бетон (бежевый)","label":"бетон (бежевый)","color":"#b8b0a4","rate":550}};
var ANGLE={barLength:3000,rate:100,trip:500};
var FACET={none:0,grind:0,'10':50,'20':100,'25':150};
var SHAPES={rect:1,arch:1,rounded:1,circle:1,oval:1,capsule:1,semicircle:1,double:1,semidouble:1};
function fit(w,h,s){return Math.max(w,h)<=s.long&&Math.min(w,h)<=s.short;}
function perimeter(shape,w,h,h2,gap){
 var full=h+(shape==='double'||shape==='semidouble'?h2:0)+gap;
 if(shape==='circle')return Math.PI*w/1000;
 if(shape==='arch'){var radius=w/2;if(h<radius)throw Error('Для арочного зеркала высота должна быть не меньше половины ширины.');return (Math.PI*radius+2*(h-radius)+w)/1000;}
 if(shape==='oval'){var a=w/2,b=h/2,q=((a-b)/(a+b))**2;return Math.PI*(a+b)*(1+3*q/(10+Math.sqrt(4-3*q)))/1000;}
 if(shape==='capsule'){var short=Math.min(w,h),long=Math.max(w,h);return (Math.PI*short+2*(long-short))/1000;}
 if(shape==='semicircle'||shape==='semidouble'){
  var radius=full/2,edge=Math.PI*radius+full;
  if(shape==='semidouble'){
   if(gap){
    // The waste removes the curved and straight sides; two cut edges remain.
    var start=Math.acos(1-2*h/full),end=Math.acos(1-2*(h+gap)/full);
    edge-=radius*(end-start)+gap;
    for(var y of [h,h+gap]){
     var norm=(y-radius)/radius;
     edge+=w*Math.sqrt(Math.max(0,1-norm*norm));
    }
   }else edge+=2*w*Math.sqrt(Math.max(0,1-((h-radius)/radius)**2));
  }
  return edge/1000;
 }
 return (shape==='double'?2*(2*w+h+h2):2*(w+h))/1000;
}
function bars(shape,w,h,h2,per){
 if(shape!=='rect'&&shape!=='rounded'&&shape!=='double')return Math.ceil(per*1000/ANGLE.barLength);
 var sides=shape==='double'?[w,w,h,h,w,w,h2,h2]:[w,w,h,h],bins=[];
 sides.sort(function(a,b){return b-a;});
 sides.forEach(function(side){while(side>0){var piece=Math.min(side,3000),slot=bins.findIndex(function(x){return x+piece<=3000;});if(slot<0)bins.push(piece);else bins[slot]+=piece;side-=piece;}});
 return bins.length;
}
function calculate(o){
 o=o||{};var shape=o.shape,w=Number(o.width),h=Number(o.height),h2=Number(o.height2)||0;
 if(!SHAPES[shape])throw Error('Для этой формы требуется индивидуальный расчёт.');
 if(o.material&&o.material!=='silver')throw Error('Для этого полотна требуется индивидуальный расчёт.');
 if(o.sand&&o.sand!=='none')throw Error('Пескоструйный рисунок рассчитывается по эскизу.');
 if(shape==='circle')h=w;
 var split=shape==='double'||shape==='semidouble';
 var gap=shape==='semidouble'?Number(o.shelfHeight)||0:0;
 if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(h2)||!Number.isFinite(gap)||w<300||h<300||(split&&h2<300)||gap<0)throw Error('Размер каждой цельной части должен быть от 30 см.');
 if(gap&&(!Number.isFinite(Number(o.shelfWidth))||Number(o.shelfWidth)<300||Number(o.shelfWidth)>w))throw Error('Ширина полки должна быть от 30 см до ширины зеркала.');
 var full=h+(split?h2:0)+gap;
 var pieces=split&&!gap?[[w,h],[w,h2]]:[[w,full]];
 var supplier=pieces.every(function(p){return fit(p[0],p[1],STAS);})?STAS:MAXIM;
 if(!pieces.every(function(p){return fit(p[0],p[1],supplier);}))throw Error('Размер заготовки превышает 320 × 200 см. Нужен индивидуальный расчёт.');
 var area=w*full/1e6,per=perimeter(shape,w,h,h2,gap),figured=shape!=='rect'&&shape!=='double';
 // Фигурную деталь считаем из прямоугольной заготовки; обработка по её периметру.
 var edgePer=figured?2*(w+full)/1000:per;
 var facet=String(o.facet===undefined?'none':o.facet);if(facet==='0')facet='none';
 if(!Object.prototype.hasOwnProperty.call(FACET,facet))throw Error('Уточните обработку кромки.');
 var rates=o.rates||{}, cloud=root.MirrorCloudTariffs||{sheet:1650,edge:150,curvedSheetMultiplier:1.12,lightMultiplier:2.5,unlitMultiplier:2};
 var glassRate=supplier===STAS?(Number(rates.mirror)||cloud.sheet):(Number(rates.maximMirror)||cloud.sheet);
 var edgeRate=figured?(Number(rates.edge)||cloud.edge):(supplier===STAS?(Number(rates.edge)||cloud.edge):(Number(rates.maximEdge)||cloud.edge));
 var facetExtra=FACET[facet];
 if(facet!=='none'&&rates.edge){var custom=facet==='grind'?rates.grind:rates['facet'+facet];if(Number.isFinite(Number(custom)))facetExtra=Number(custom)-Number(rates.edge);}
 // Доплата 12% только к полотну фигурного зеркала.
 var glass=area*glassRate*(figured?cloud.curvedSheetMultiplier:1),edge=edgePer*(edgeRate+facetExtra);
 var frontFrame=o.faceFrame&&o.faceFrame!=='none';
 if(frontFrame&&figured)throw Error('Лицевая рама доступна только для прямоугольных зеркал.');
 var light=!!o.light,glue=!light&&o.mountMethod==='glue';
 var mounting=glue||light?0:(area>1.5?4:area>1.2?3:2)*(Number(rates.mount)||150);
 var led=light?(Math.ceil(per/(Number(rates.ledLen)||5))*(Number(rates.ledRoll)||700)+(Number(rates.block)||800)+(Number(rates.switch)||500)):0;
 var markup=light?cloud.lightMultiplier:cloud.unlitMultiplier;
 var production=(glass+edge)*markup+led+mounting;
 if(o.film)production+=area*200;
 var floatingLightCost=(o.frontLight||o.lightType==='front'||o.floatingLight)?area*2000:0; var oversizedPiece=pieces.some(function(piece){var longSide=Math.max(piece[0],piece[1]),shortSide=Math.min(piece[0],piece[1]);return longSide>2500||shortSide>1600;}); var facetTripCost=facet!=='none'&&facet!=='grind'&&oversizedPiece?700:0;
 if(o.heat)production+=2500;
 if(o.ledProfile&&light)production+=per*300;
 var installBase=o.install?(light?Math.max(2500,Math.max(2000,area*1300)+500):Math.max(2000,area*1300)):0;
 var frameDisabled=!!o.frameDisabled;
 var required=!frameDisabled&&!glue&&(full>=2000||w>1000);
 var aluFrame=!frameDisabled&&!glue&&(required||!!o.aluFrame),angleBars=aluFrame?bars(shape,w,h,h2,per):0;
 var angleTrip=aluFrame&&supplier===MAXIM?(Number(rates.frameTrip)||ANGLE.trip):0;
 var glassTrip=supplier===MAXIM?(Number(rates.maximTrip)||1000):0;
 var frameRate=light?70:(Number(rates.aluFrameRate)||ANGLE.rate);
 var framePurchase=angleBars*3*frameRate;
 var faceFrameBars=frontFrame?Math.ceil(per/2.7-1e-12):0;
 if(frontFrame&&!Object.prototype.hasOwnProperty.call(FACE_FRAMES,o.faceFrame))throw Error('Выберите цвет алюминиевой рамы.');
 var frameRateCloud=frontFrame&&cloud.faceFrameRates?cloud.faceFrameRates[o.faceFrame]:undefined;
 var faceFrameCost=frontFrame?per*(Number.isFinite(frameRateCloud)&&frameRateCloud>0?frameRateCloud:FACE_FRAMES[o.faceFrame].rate):0;
 if(frontFrame){if(figured)throw Error('Лицевая рама доступна только для прямоугольных зеркал.');production+=faceFrameCost;}
 var factor=light?1:(1+(Number.isFinite(Number(rates.tax))?Number(rates.tax):6)/100)*(1+(Number.isFinite(Number(rates.extra))?Number(rates.extra):2)/100),installation=installBase*factor;
 var procurement=glassTrip+angleTrip;
 var delivery=Number(o.deliveryPrice)||0;
 var total=(production-faceFrameCost+installBase)*factor+faceFrameCost+framePurchase+procurement+delivery+floatingLightCost+facetTripCost;
 return {total:total,glassCost:glass,edgeCost:edge,edgePerimeter:edgePer,ledCost:led,floatingLightCost:floatingLightCost,productionCost:production,area:area,perimeter:per,totalHeight:full,supplier:supplier===STAS?'Стас':'Максим',supplierRate:glassRate,productionDays:supplier.days,leadTime:supplier===STAS?'express':'standard',eligibleExpress:supplier===STAS,requiredFrame:required,aluFrame:aluFrame,angleBars:angleBars,angleCharge:framePurchase+angleTrip,faceFrameBars:faceFrameBars,faceFrameCost:faceFrameCost,glassTrip:glassTrip,angleTrip:angleTrip,procurement:procurement,installation:installation,delivery:delivery,mountCharge:mounting,mirror:total-delivery-procurement-installation,serviceFactor:factor};
}
var api={calculate:calculate,angleBars:bars,faceFrames:FACE_FRAMES,constants:{stas:STAS,maxim:MAXIM,angle:ANGLE}};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MirrorStavropolPricing=api;
})(typeof window==='object'?window:globalThis);
