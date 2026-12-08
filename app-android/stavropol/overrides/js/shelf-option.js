/* Optional shelf opening in a two-piece semicircle. The blank remains full height. */
(function(root){
'use strict';
function el(id){return document.getElementById(id);}
function read(id){return root.MirrorSize&&el(id)?Number(root.MirrorSize.read(el(id)))||0:0;}
function value(){return el('shelf-enabled')&&el('shelf-enabled').checked?{height:read('shelf-height'),width:read('shelf-width'),total:read('shelf-total')}:null;}
function height(){var x=value();return x?x.height:0;}
function mount(){
 var row=el('rowH2'),form=el('quote-form');if(!row||!form)return;
 var box=document.createElement('div');box.id='shelf-option';box.className='field hidden';
 box.innerHTML='<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="shelf-enabled"> Полка между двумя частями</label><div id="shelf-fields" hidden style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px"><label>Общая высота, см<input type="number" id="shelf-total" min="90" max="320" step="0.1" value="200"></label><label>Высота участка под полку, см<input type="number" id="shelf-height" min="1" max="100" step="0.1" value="20"></label><label>Ширина полки, см<input type="number" id="shelf-width" min="30" max="200" step="0.1" value="100"></label><p id="shelf-lower-note" style="grid-column:1/-1;margin:0"></p></div>';
 row.after(box);
 var frame=el('aluFrameOpt');
 if(!frame){frame=document.createElement('label');frame.id='aluFrameOpt';frame.innerHTML='<input type="checkbox" name="option" value="alu-frame"><span>Каркас из алюминиевого уголка 1,5 мм</span>';(el('quote-form')||row).appendChild(frame);}
 if(frame&&!document.querySelector('[name="mount-method"]')){
  var method=document.createElement('div');method.id='mountMethodOpt';method.className='field mount-method-choice';method.innerHTML='<label>Способ крепления</label><div class="options options--grid"><label><input type="radio" name="mount-method" value="fixings" checked><span>На крепёж</span></label><label><input type="radio" name="mount-method" value="glue"><span>На клей</span></label></div>';var extraOptions=form.querySelector('.options--checks');if(extraOptions)extraOptions.after(method);else frame.before(method);
 }
 var busy=false;
 function sync(){
  if(busy)return;busy=true;
  try{
   var semi=!!document.querySelector('input[name="shape"][value="semidouble"]:checked'),on=semi&&el('shelf-enabled').checked;
   box.classList.toggle('hidden',!semi);el('shelf-fields').hidden=!on;
   var lower=el('height2');lower.readOnly=on;
   if(on){var mm=read('shelf-total')-read('height')-read('shelf-height');el('shelf-lower-note').textContent=mm>=300?'Нижняя зеркальная часть: '+(mm/10).toLocaleString('ru-RU')+' см':'Нижняя часть должна быть не меньше 30 см.';
    if(mm>=300&&Number.isFinite(mm)){root.MirrorSize.write(lower,mm);lower.dispatchEvent(new Event('input',{bubbles:true}));}}
  }finally{busy=false;}
 }
 ['shelf-enabled','shelf-total','shelf-height','height'].forEach(function(id){el(id).addEventListener('input',sync);el(id).addEventListener('change',sync);});
 form.addEventListener('change',function(e){if(e.target.name==='shape')sync();});sync();
}
root.MirrorShelf={read:value,height:height};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})(window);
