/* One visible offline lead-time control for Stavropol pricing and production dates. */
(function(root){
'use strict';
function el(id){return document.getElementById(id);}
var manuallyChoseStandard=false;
function dims(){
 var size=root.MirrorSize;
 var read=function(id){var n=el(id);return n?(size?size.read(n):Number(n.value)*10):0;};
 var w=read('width'),h=read('height'),h2=read('height2')||0;
 var shape=document.querySelector('input[name="shape"]:checked')?.value||'rect';
 if(shape==='circle')h=w;
 var parts=[[w,h]];
 if(shape==='semidouble'&&root.MirrorShelf&&root.MirrorShelf.height())parts=[[w,h+h2+root.MirrorShelf.height()]];else if(shape==='double'||shape==='semidouble')parts.push([w,h2]);
 var valid=parts.every(function(p){return Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=300&&p[1]>=(parts.length===2?10:300);});
 var fits=function(p,max,min){return Math.max(p[0],p[1])<=max&&Math.min(p[0],p[1])<=min;};
 return {valid:valid,express:valid&&parts.every(function(p){return fits(p,2500,1600);}),standard:valid&&parts.every(function(p){return fits(p,3200,2000);})};
}
function selected(){return dims().express?'express':'standard';}
function refresh(){
 var status=dims(),fast=el('stav-lead-express'),slow=el('stav-lead-standard'),note=el('stav-lead-note'),heading=el('stav-lead-status');
 if(!fast||!slow)return;
 fast.disabled=status.valid&&!status.express;
 slow.disabled=status.valid&&(!status.standard||status.express);
 if(status.valid){
  if(status.express){fast.checked=true;slow.checked=false;}
  else if(status.standard){slow.checked=true;}
  else{fast.checked=false;slow.checked=false;}
 }
 var days=status.valid&&!status.standard?null:selected()==='express'?7:10;
 if(heading)heading.textContent=days===null?'Размер превышает допустимый формат':root.MirrorProductionDate.text(days);
 if(note){
  note.textContent=!status.valid?'Укажите корректные размеры для выбора срока.':
   !status.standard?'Формат больше 320 × 200 см — стоимость и срок согласуются индивидуально.':
   !status.express?'По размеру подходит Максим: 1 550 ₽/м², до 10 дней.':
   'По размеру подходит Стас: 1 650 ₽/м², до 7 дней.';
 }
}
function updateResultIfShown(){
 var r=el('calc-result');
 if(r&&r.classList.contains('show')&&root.calculateMirrorInPlace)root.calculateMirrorInPlace();
}
function mount(){
 var form=el('quote-form');if(!form||el('stav-lead-choice'))return;
 var field=document.createElement('div');field.id='stav-lead-choice';field.className='field supplier-choice';field.setAttribute('role','group');field.setAttribute('aria-label','Выбор срока изготовления зеркала');
 field.innerHTML='<div class="stav-lead-caption">Срок изготовления и стоимость полотна</div>'+
  '<div class="stav-lead-options">'+
  '<label><input id="stav-lead-express" type="radio" name="stavLeadTime" value="express" checked><span><b>До 7 дней</b><small>1 650 ₽/м²</small><small>макс. 250 × 160 см</small></span></label>'+
  '<label><input id="stav-lead-standard" type="radio" name="stavLeadTime" value="standard"><span><b>До 10 дней</b><small>1 550 ₽/м²</small><small>макс. 320 × 200 см</small></span></label></div>'+
  '<div id="stav-lead-status" class="stav-lead-status" aria-live="polite"></div>'+
  '<p id="stav-lead-note" class="form-hint" aria-live="polite"></p>';
 form.prepend(field);
 field.addEventListener('change',function(event){
  if(event.target.name==='stavLeadTime'){
   manuallyChoseStandard=event.target.value==='standard';
   refresh();updateResultIfShown();
  }
 });
 form.addEventListener('input',function(e){if(['width','height','height2'].includes(e.target.id))refresh();});
 form.addEventListener('change',function(e){if(e.target.name==='shape'||['width','height','height2'].includes(e.target.id))refresh();});
 form.addEventListener('click',function(e){if(e.target.closest('.stepper-btn'))queueMicrotask(refresh);});
 refresh();
}
root.MirrorStavLead={selected:selected,refresh:refresh,eligibility:dims};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})(window);
