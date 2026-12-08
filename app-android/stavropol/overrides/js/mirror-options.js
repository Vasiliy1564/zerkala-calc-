/* Customer choices: decorative pattern, edge, facet and optional sandblasting. */
(function(root){
'use strict';
var patterns=['КЛАССИКА (лабиринт)','КОЛОТЫЙ ЛЕД','ФУДЖИ','ТУРКУЗАН','ЛИТЕУС','РОУЗ','КОКО','БАРОККО','АЛЛАДИН','СИТЕЦ','ВИНТАЖ','ТЕАРА','ОМУТ','ЮТА','ФЕНИКС','ФЬЮЗИ'];
function selected(name,fallback){var el=document.querySelector('input[name="'+name+'"]:checked');return el?el.value:fallback;}
function read(){return {decor:document.getElementById('mirror-decor').value,machine:'auto',facet:selected('mirror-facet','0'),sand:selected('mirror-sand','none'),sandArea:document.getElementById('mirror-sand-area').value,sandComplexity:document.getElementById('mirror-sand-complexity').value};}
function restore(o){
 o=o||{};document.getElementById('mirror-decor').value=o.decor||patterns[0];
 ['facet','sand'].forEach(function(k){var v=String(o[k]||(k==='facet'?'0':'none'));document.querySelectorAll('input[name="mirror-'+k+'"]').forEach(function(el){el.checked=el.value===v;});});
 document.getElementById('mirror-sand-area').value=o.sandArea||'';document.getElementById('mirror-sand-complexity').value=o.sandComplexity||'1';visible();
}
function facetCost(o,q){var arsenal=q.supplier==='arsenal';var rate=(arsenal?{0:0,10:200,15:230,20:270}:{0:0,10:180,15:200,20:220})[o.facet||0];if(rate===undefined)throw Error('Выберите фацет');return q.billedMetres*rate*(q.shapeRate?1.5:1);}
function sandCost(o,q){
 if(!o.sand||o.sand==='none')return 0;
 var arsenal=q.supplier==='arsenal';
 var rate=(arsenal?{matte:1400,pattern:2500}:{matte:900,pattern:1900})[o.sand],area=Number(String(o.sandArea||'').replace(',','.')),complexity=o.sand==='pattern'?Number(o.sandComplexity||1):1;
 if(!rate)throw Error('Выберите пескоструйную обработку');
 if(!Number.isFinite(area)||area<=0)throw Error('Укажите площадь пескоструйной обработки в м²');
 if(area>q.area+1e-8)throw Error('Площадь обработки не может быть больше площади зеркала');
 if([1,1.5,2].indexOf(complexity)<0)throw Error('Выберите сложность рисунка');
 return Math.max(500,area*(arsenal&&o.sand==='pattern'?(complexity===1?2500:3300):rate*complexity));
}
function sandLabel(o){if(!o.sand||o.sand==='none')return '';return (o.sand==='matte'?'Сплошная матировка':'Пескоструйный рисунок')+' · '+String(o.sandArea).replace('.',',')+' м²'+(o.sand==='pattern'&&Number(o.sandComplexity)>1?' · '+(Number(o.sandComplexity)===1.5?'сложный':'особо сложный')+' рисунок':'');}
function edgeLabel(label,o,q){return Number(o.facet)?'Фацет '+o.facet+' мм':label;}
function visible(){
 var m=document.querySelector('input[name="material"]:checked');document.getElementById('mirror-decor-field').hidden=!m||m.value!=='decorative';
 var shape=document.querySelector('input[name="shape"]:checked');var curved=shape&&shape.value!=='rect'&&shape.value!=='double';var facetBox=document.getElementById('mirror-facet-field');if(facetBox)facetBox.hidden=!!curved;if(curved){document.querySelectorAll('input[name="mirror-facet"]').forEach(function(f){f.checked=f.value==='0';});var grind=document.querySelector('input[name="edge"][value="grind"]');if(grind)grind.checked=true;}var sand=selected('mirror-sand','none');document.getElementById('mirror-sand-details').hidden=sand==='none';document.getElementById('mirror-sand-complexity-field').hidden=sand!=='pattern';
}
var api={read:read,restore:restore,facetCost:facetCost,sandCost:sandCost,sandLabel:sandLabel,edgeLabel:edgeLabel};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MirrorCalcOptions=api;
if(!root.document)return;
function choices(name,items){return '<div class="options options--grid">'+items.map(function(item,i){return '<label><input type="radio" name="'+name+'" value="'+item[0]+'"'+(i===0?' checked':'')+'><span>'+item[1]+'</span></label>';}).join('')+'</div>';}
var decor=document.createElement('div');decor.className='field';decor.id='mirror-decor-field';decor.hidden=true;decor.innerHTML='<label for="mirror-decor">Рисунок декоративного зеркала</label><select class="mirror-option-select" id="mirror-decor">'+patterns.map(function(p){return '<option>'+p+'</option>';}).join('')+'</select>';
document.querySelector('input[name="material"]').closest('.field').after(decor);
var edge=document.querySelector('input[name="edge"]').closest('.field');
var facet=document.createElement('fieldset');facet.className='field mirror-choice-field';facet.id='mirror-facet-field';facet.innerHTML='<legend>Выберите фацет</legend><p class="form-hint">Фацет — декоративный скошенный край зеркала. Можно выбрать зеркало без фацета.</p>'+choices('mirror-facet',[['0','Без фацета'],['10','Фацет 10 мм'],['15','Фацет 15 мм'],['20','Фацет 20 мм']]);edge.after(facet);
var sand=document.createElement('fieldset');sand.className='field mirror-choice-field';sand.id='mirror-sand-field';sand.innerHTML='<legend>Пескоструйная обработка</legend>'+choices('mirror-sand',[['none','Без пескоструя'],['matte','Сплошная матировка'],['pattern','Пескоструйный рисунок']])+'<div id="mirror-sand-details" hidden><label for="mirror-sand-area">Площадь обработки, м²</label><input class="mirror-option-select" id="mirror-sand-area" type="text" inputmode="decimal" placeholder="Например, 0,3"><div id="mirror-sand-complexity-field" hidden><label for="mirror-sand-complexity">Сложность рисунка</label><select class="mirror-option-select" id="mirror-sand-complexity"><option value="1">Обычный рисунок</option><option value="1.5">Сложный рисунок</option><option value="2">Особо сложный рисунок</option></select></div><p class="form-hint">Расположение и эскиз рисунка согласуем при заказе.</p></div>';facet.after(sand);
[decor,facet,sand].forEach(function(el){function update(){visible();if(root.calculateMirrorInPlace)root.calculateMirrorInPlace();}el.addEventListener('change',update);if(el===sand)el.addEventListener('input',function(e){if(e.target.id==='mirror-sand-area')update();});});
document.querySelectorAll('input[name="shape"]').forEach(function(el){el.addEventListener('change',visible);});document.querySelectorAll('input[name="material"]').forEach(function(el){el.addEventListener('change',visible);});visible();
})(typeof window==='object'?window:globalThis);
