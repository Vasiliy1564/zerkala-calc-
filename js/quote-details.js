/* Presentation and quote copying only. All amounts come from the site's pricing engine. */
(function(){
'use strict';
function money(n){return Math.round(n).toLocaleString('ru-RU')+' ₽';}
function exact(n){return Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽';}
function refresh(data){return window.MirrorOrderPricing.refreshServices?window.MirrorOrderPricing.refreshServices(data):data;}
function breakdown(t){
 var installation=Math.round(t.installationAfterDiscount),delivery=Math.round(t.deliveryExtra===undefined?t.delivery:t.deliveryExtra),carry=Math.round(t.carry||0);
 return {mirror:t.total-installation-delivery-carry,carry:carry,installation:installation,delivery:delivery,total:t.total};
}
function safe(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function deliveryText(t){
 if(!t.deliveryRequested)return 'Доставка не включена.';
 if(t.deliveryPending)return 'Доставка: от '+money(t.delivery)+'; точная сумма после указания адреса.';
 var amount=t.deliveryExtra===undefined?t.delivery:t.deliveryExtra;
 return (t.deliveryAddress?'Адрес доставки: '+t.deliveryAddress+'. ':'')+'Доставка: '+money(amount)+'.';
}
function priceRows(t){
 var p=breakdown(t);
 return '<div class="row"><span>Стоимость '+(t.count===1?'зеркала':'зеркал')+'</span><i class="dash"></i><span>'+money(p.mirror)+'</span></div>'+
  '<div class="row"><span>Установка'+(t.discount?' (со скидкой '+t.discountRate+'%)':'')+'</span><i class="dash"></i><span>'+(t.installedCount?money(p.installation):'не выбрана')+'</span></div>'+
  (t.carryRequested?'<div class="row"><span>Подъём до квартиры</span><i class="dash"></i><span>'+(t.carryPending?(p.carry?money(p.carry)+' + по согласованию':'по согласованию — не включён'):money(p.carry))+'</span></div>':'')+
  (t.deliveryRequested?'<div class="row"><span>Доставка</span><i class="dash"></i><span>'+(t.deliveryPending?(p.delivery?money(p.delivery)+' + по адресу':'укажите адрес'):money(p.delivery))+'</span></div>':'');
}
function entries(items,t){
 var running=0,shown=0,installRunning=0,installShown=0,deliveryRunning=0,deliveryShown=0;
 return items.map(function(item,i){
  var data=refresh(item.data),base=data.total,installation=0,carryPrice=0;
  data.rows.forEach(function(row){if(row.key==='purchase-trip'||row.key==='customer-delivery')base-=row.sale;if(row.key==='installation')installation+=row.sale;if(row.key==='carry')carryPrice+=row.sale*item.qty;});
  var before=base*item.qty,discount=installation*item.qty*t.discountRate/100,subtotal=before-discount;
  running+=subtotal+(t.trip+t.delivery)*item.qty/t.count;var display=Math.round(running)-shown;
  if(i===items.length-1)display=t.total-shown;
  shown+=display;
  installRunning+=installation*item.qty-discount;deliveryRunning+=(t.deliveryExtra===undefined?t.delivery:t.deliveryExtra)*item.qty/t.count;
  var installPrice=Math.round(installRunning)-installShown,deliveryPrice=Math.round(deliveryRunning)-deliveryShown;
  installShown+=installPrice;deliveryShown+=deliveryPrice;
  return {item:item,data:data,before:before,installation:installation*item.qty,discount:discount,discountRate:t.discountRate,subtotal:subtotal,display:display,carryPrice:carryPrice,mirrorPrice:display-installPrice-deliveryPrice-carryPrice,installationPrice:installPrice,deliveryIncluded:!!t.deliveryBase,deliveryPrice:deliveryPrice};
 });
}
function params(item){
 var m=item.data.mirror,lines=[m.name+' — '+item.qty+' шт.','Размеры: '+window.MirrorSize.dimensions(m.size)+'.','Полотно: '+m.materialLabel+'.','Срок изготовления: '+(m.leadTimeLabel||'до 10 дней')+'.','Кромка: '+m.edgeLabel+'.','Подсветка: '+(m.light?'да':'нет')+'.'];
 if(m.mirrorOptions&&window.MirrorCalcOptions&&window.MirrorCalcOptions.sandLabel(m.mirrorOptions))lines.push('Пескоструйная обработка: '+window.MirrorCalcOptions.sandLabel(m.mirrorOptions)+'.');
 if(m.light)lines.push('Тип подсветки: '+(m.lightType==='front'?'фронтальная':'парящая')+'.');
 if(m.light)lines.push('Тип подсветки: '+(m.lightType==='front'?'фронтальная':'парящая')+'.');
 if(m.light)lines.push('Цвет света: '+({warm:'тёплый',neutral:'нейтральный',cold:'холодный',tri:'трёхцветный',tri:'трёхцветный'}[m.clr]||m.clr)+'.','Управление: '+({wave:'взмах рукой',touch:'сенсор',remote:'пульт',smart:'Wi-Fi'}[m.ctrl]||m.ctrl)+'.');
 lines.push('Бронеплёнка: '+(m.film?'да':'нет')+'.','Подогрев: '+(m.heat?'да':'нет')+'.');
 if(m.carry&&m.carry.enabled)lines.push('Подъём: '+m.carry.floor+'-й этаж, '+(m.carry.method==='lift'?'на лифте (зеркало помещается)':'пешком')+'.');
 if(m.shelfHeight)lines.push('Место под полку: '+(m.shelfHeight/10)+' см; ширина полки: '+(m.shelfWidth/10)+' см.');
 if(m.aluFrame)lines.push('Каркас из алюминиевого уголка: да.');
 if(m.ledProfile)lines.push('Светодиодная лента в профиле: да.');
 if(m.faceFrame&&m.faceFrame!=='none')lines.push('Лицевая рама: '+({"white":"белая матовая","black":"чёрная матовая","gold":"золото глянец","aluminum":"натуральный алюминий","silver":"серебро матовое","bronze":"бронза","champagne":"шампань","chocolate":"шоколад","telegrey1":"Телегрей 1","telegrey2":"Телегрей 2","telegrey4":"Телегрей 4","concrete557":"бетон 557","concrete558":"бетон 558","concrete3":"бетон (бежевый)"}[m.faceFrame]||m.faceFrame)+'.');
 return lines;
}
function itemText(entry,index){var lines=params(entry.item);if(index!==undefined)lines[0]=(index+1)+'. '+lines[0];lines.push('Стоимость '+(entry.item.qty===1?'зеркала':'зеркал')+': '+money(entry.mirrorPrice)+'.','Установка'+(entry.discount?' (со скидкой '+entry.discountRate+'%)':'')+': '+(entry.item.data.mirror.install?money(entry.installationPrice):'не выбрана')+'.');if(entry.item.data.mirror.carry&&entry.item.data.mirror.carry.enabled)lines.push('Подъём: '+(window.MirrorOrderPricing.carryPrice(window.MirrorOrderPricing.maxSide(entry.item.data.mirror),entry.item.data.mirror.carry).pending?'по согласованию, не включён':money(entry.carryPrice))+'.');lines.push('Итого по позиции: '+money(entry.display-entry.deliveryPrice)+'.');return lines.join('\n');}
/* Payment split is presentation-only; pricing comes from MirrorOrderPricing. */
function payment(t){
 if(!t||t.needsQuote||t.mixedRegions||!Number.isFinite(Number(t.total))||Number(t.total)<0)return null;
 var total=Math.round(Number(t.total)),deposit=Math.round(total*0.7);
 return {deposit:deposit,balance:total-deposit,preliminary:!!(t.deliveryPending||t.carryPending)};
}
function paymentRows(t){
 var p=payment(t);if(!p)return '';
 return '<div class="payment-summary" role="group" aria-label="Условия оплаты"><div class="payment-summary-title">Оплата заказа</div><div class="payment-summary-line"><span>Предоплата 70%</span><strong>'+money(p.deposit)+'</strong></div><div class="payment-summary-line"><span>Остаток 30%</span><strong>'+money(p.balance)+'</strong></div><p class="payment-summary-note">'+(p.preliminary?'Суммы предварительные: стоимость доставки или подъёма требует уточнения.':'Предоплата при оформлении заказа. Остаток — после изготовления.')+'</p></div>';
}

function quote(items,t,title){
 if(!items.length||t.mixedRegions||t.needsQuote)return '';
 var list=entries(items,t),lines=[title||'Расчёт заказа зеркал','Количество: '+t.count+' шт.',''];
 list.forEach(function(entry,i){lines.push(itemText(entry,i),'');});
 lines.push(deliveryText(t));
 
 var p=breakdown(t);
 if(items.length>1)lines.push('','Стоимость зеркал: '+money(p.mirror)+'.','Установка'+(t.discount?' (со скидкой '+t.discountRate+'%)':'')+': '+(t.installedCount?money(p.installation):'не выбрана')+'.');
 
 if(items.length>1&&t.carryRequested)lines.push('Подъём до квартиры: '+money(p.carry)+'.');
 if(t.carryPending)lines.push('Подъём требует согласования; его несогласованная стоимость не включена.');
 lines.push('',(t.carryPending?'Итого без несогласованного подъёма: ':t.deliveryPending?'Предварительная стоимость: ':'Итоговая стоимость: ')+money(p.total)+'.');
 var split=payment(t);
 if(split)lines.push('Предоплата 70%: '+money(split.deposit)+'.','Остаток 30%: '+money(split.balance)+'.');
 if(split&&split.preliminary)lines.push('Суммы предварительные; после уточнения доставки или подъёма они могут измениться.');
 if(items.some(function(item){return item.data.mirror.estimate;}))lines.push('Стоимость фигурного контура уточняется после согласования.');

 return lines.join('\n');
}
/* A concise customer message for marketplace chats. Keep payment terms on the site. */
function clientQuote(items,t){
 if(!items.length||t.mixedRegions||t.needsQuote)return '';
 var list=entries(items,t),p=breakdown(t),lines=[];
 list.forEach(function(entry){
  var m=entry.item.data.mirror,size=window.MirrorSize.dimensions(m.size),title='Зеркало '+size;
  if(entry.item.qty>1)title+=' · '+entry.item.qty+' шт.';
  lines.push(title+' — '+money(entry.mirrorPrice));
  var included=[];
  if(m.materialLabel)included.push(m.materialLabel);
  if(m.edgeLabel)included.push('кромка: '+m.edgeLabel.toLowerCase());
  if(m.light){included.push((m.lightType==='front'?'фронтальная':'парящая')+' LED-подсветка');if(m.clr)included.push(({warm:'тёплый',neutral:'нейтральный',cold:'холодный',tri:'трёхцветный'}[m.clr]||m.clr)+' свет');if(m.ctrl)included.push('управление: '+({wave:'взмах рукой',touch:'сенсор',remote:'пульт',smart:'Wi-Fi'}[m.ctrl]||m.ctrl));}
  if(m.film)included.push('бронеплёнка');
  if(m.heat)included.push('подогрев с отдельной сенсорной кнопкой');
  if(m.aluFrame)included.push('каркас из алюминиевого уголка 1,5 мм');
  if(m.ledProfile)included.push('лента в профиле');
  if(m.faceFrame&&m.faceFrame!=='none')included.push('рама из алюминиевого уголка 10 × 10 мм, '+({"white":"белая матовая","black":"чёрная матовая","gold":"золото глянец","aluminum":"натуральный алюминий","silver":"серебро матовое","bronze":"бронза","champagne":"шампань","chocolate":"шоколад","telegrey1":"Телегрей 1","telegrey2":"Телегрей 2","telegrey4":"Телегрей 4","concrete557":"бетон 557","concrete558":"бетон 558","concrete3":"бетон (бежевый)"}[m.faceFrame]||m.faceFrame));
  if(m.mirrorOptions&&window.MirrorCalcOptions){var sand=window.MirrorCalcOptions.sandLabel(m.mirrorOptions);if(sand)included.push('пескоструй: '+sand);}
  if(m.shelfHeight)included.push('место под полку '+(m.shelfHeight/10)+' см');
  if(included.length)lines.push('В стоимость зеркала входит: '+included.join(', ')+'.');
 });
 if(t.installedCount)lines.push('Установка — '+money(p.installation));
 if(t.deliveryRequested)lines.push('Доставка — '+(t.deliveryPending?(p.delivery?'от '+money(p.delivery)+', точная сумма по адресу':'укажите адрес'):money(p.delivery)));
 if(t.carryRequested)lines.push('Подъём — '+(t.carryPending?'уточняется':money(p.carry)));
 var totalLabel=t.deliveryPending||t.carryPending?'Предварительный итог':t.installedCount?'Зеркало с установкой':'Итого';
 if(t.deliveryRequested&&!t.deliveryPending)totalLabel=t.installedCount?'Зеркало с установкой и доставкой':'Зеркало с доставкой';
 lines.push('Гарантия на зеркальное полотно — 5 лет.');
 if(items.some(function(item){return !!item.data.mirror.light;}))lines.push('Гарантия на LED-подсветку — 1,5 года.');
 if(t.installedCount)lines.push('Гарантия на монтаж — 2 года.');
 lines.push(totalLabel+' — '+money(p.total));
 return lines.join('\n');
}
window.MirrorOrderView={entries:entries,quote:quote,clientQuote:clientQuote,itemText:itemText,money:money,deliveryText:deliveryText,breakdown:breakdown,priceRows:priceRows,payment:payment,paymentRows:paymentRows};
})();


