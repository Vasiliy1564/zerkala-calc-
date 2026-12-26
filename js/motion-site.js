/* Approved photographic presentation; existing pricing and order engines are retained. */
(()=>{'use strict';
const $=s=>document.querySelector(s),form=$('#quote-form'),stage=$('#stage'),mirror=$('#motion-mirror'),source=$('#mirrorSvg'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!form||!stage||!mirror||!source)return;
const names={rect:'Прямоугольник',rounded:'Скруглённые углы',arch:'Арка',circle:'Круг',oval:'Овал',capsule:'Овал с прямыми боками',curved:'Волна',semicircle:'Полукруг',double:'Из двух частей',semidouble:'Полукруг из двух частей'};
let changeTimer=0,latest='',visit=null;
const PREVIEW_HOLD_MS=2500;
/* One cancellable preview visit; keep the exact on-screen position of the chosen control. */
let previewBackButton=null;
function getPreviewBackButton(){
 if(previewBackButton)return previewBackButton;
 previewBackButton=document.createElement('button');
 previewBackButton.id='return-to-calculator';previewBackButton.type='button';
 previewBackButton.textContent='← Назад к выбору';
 previewBackButton.setAttribute('aria-label','Вернуться к выбранной настройке зеркала');
 previewBackButton.hidden=true;
 previewBackButton.addEventListener('click',()=>returnFromPreview(visit));
 document.body.appendChild(previewBackButton);
 return previewBackButton;
}
function placePreviewBackButton(){
 if(!previewBackButton||previewBackButton.hidden)return;
 const bars=[document.querySelector('.quickbar'),document.querySelector('.action-bar')];
 let obstruction=0;
 bars.forEach(function(bar){
   if(!bar)return;
   const css=getComputedStyle(bar);
   if(css.display==='none'||css.position!=='fixed')return;
   const rect=bar.getBoundingClientRect();
   obstruction=Math.max(obstruction,Math.max(0,window.innerHeight-rect.top));
 });
 previewBackButton.style.bottom=(obstruction+12)+'px';
}
function captureOrigin(origin){
 const anchor=origin?.closest('label')||origin||null;
 return {anchor,offset:anchor?.getBoundingClientRect().top??0,top:window.scrollY,x:window.scrollX};
}
function stopVisit(){
 if(!visit)return;
 const current=visit;visit=null;
 clearTimeout(current.timer);cancelAnimationFrame(current.frame);
 if(current.savedStyle){
   document.documentElement.style.scrollBehavior=current.savedStyle.behavior;
   document.documentElement.style.overflowAnchor=current.savedStyle.anchor;
 }
 if(previewBackButton)previewBackButton.hidden=true;
}
function cancelForUser(event){
 if(event.target?.closest?.('#return-to-calculator'))return;
 if(event.type==='keydown'&&!['Tab','ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Escape',' '].includes(event.key))return;
 stopVisit();
}
['wheel','touchstart','touchmove','pointerdown','keydown'].forEach(type=>window.addEventListener(type,cancelForUser,{capture:true,passive:true}));
window.addEventListener('resize',placePreviewBackButton);
window.addEventListener('pagehide',stopVisit);
document.addEventListener('focusin',event=>{if(event.target.matches('#width,#height,#height2'))stopVisit();});
function scrollWithinVisit(current,target,done){
 if(visit!==current)return;
 const start=window.scrollY,top=Math.max(0,Math.min(document.documentElement.scrollHeight-window.innerHeight,target));
 const delta=top-start,duration=Math.min(680,Math.max(420,Math.abs(delta)*.32));
 if(reduced.matches||Math.abs(delta)<2){window.scrollTo({top,left:current.position.x,behavior:'instant'});done();return;}
 let began=null;
 function step(now){
   if(visit!==current)return;
   if(began===null)began=now;
   const t=Math.min(1,(now-began)/duration),ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
   window.scrollTo({top:start+delta*ease,left:current.position.x,behavior:'instant'});
   if(t<1)current.frame=requestAnimationFrame(step);else done();
 }
 current.frame=requestAnimationFrame(step);
}
function returnFromPreview(current){
 if(!current||visit!==current||current.returning)return;
 current.returning=true;clearTimeout(current.timer);cancelAnimationFrame(current.frame);
 if(previewBackButton)previewBackButton.hidden=true;
 if(!current.savedStyle){stopVisit();return;}
 const position=current.position;
 const target=position.anchor?.isConnected&&position.anchor.getClientRects().length
  ?window.scrollY+position.anchor.getBoundingClientRect().top-position.offset:position.top;
 scrollWithinVisit(current,target,stopVisit);
}

function checked(name){return form.querySelector('[name="'+name+'"]:checked');}
function mm(id){return window.MirrorSize?window.MirrorSize.read(document.getElementById(id)):Number(document.getElementById(id).value)*10;}
function ignite(container,on){window.dispatchEvent(new CustomEvent('mirror-light-scene',{detail:{id:container.id,on}}));}
function render(){
 const shape=checked('shape')?.value||'rect',material=checked('material')?.value||'silver',mode=checked('light-mode')?.value||(checked('light')?.value==='on'?(checked('light-type')?.value||'floating'):'off'),light=mode!=='off',tone=checked('clr')?.value||'warm';
 let w=mm('width'),h=shape==='circle'?w:mm('height');if(shape==='double'||shape==='semidouble')h+=mm('height2');
 if(!(w>0&&h>0))return;
 const ratio=w/h,maxW=Math.max(100,stage.clientWidth*.72),maxH=Math.max(100,stage.clientHeight*.66),width=Math.min(maxW,maxH*ratio),height=width/ratio;
 mirror.style.width=width+'px';mirror.style.height=height+'px';mirror.style.borderRadius=shape==='rect'?'2px':shape==='rounded'?'16px':shape==='arch'?(width/2)+'px '+(width/2)+'px 2px 2px':shape==='circle'||shape==='oval'?'50%':Math.min(width/2,height/2)+'px';
 stage.classList.toggle('lit',light);stage.classList.toggle('front-light',mode==='front');mirror.dataset.material=material;
 document.documentElement.style.setProperty('--led-rgb',({warm:'255,237,196',neutral:'239,248,255',cold:'194,224,255'})[tone]||'255,237,196');
 const materialText=checked('material')?.parentElement.textContent.trim()||'Серебро';
 $('#motion-caption').textContent=(names[shape]||shape)+' · '+materialText.toLowerCase()+' · '+(mode==='front'?'фронтальная подсветка':light?'парящая подсветка':'без подсветки');
 $('#motion-dimensions').textContent=shape==='circle'?'Ø '+(w/10)+' см':(w/10)+' × '+(h/10)+' см';
 // The exact generated geometry and material treatment are reused for every shape.
 let markup=source.innerHTML;
 const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 for(const id of ids){markup=markup.replaceAll('id="'+id+'"','id="motion_'+id+'"').replaceAll('url(#'+id+')','url(#motion_'+id+')');}
 let model=mirror.querySelector('.motion-model');if(!model){model=document.createElementNS('http://www.w3.org/2000/svg','svg');model.classList.add('motion-model');model.setAttribute('aria-hidden','true');mirror.prepend(model);}
 const changed=latest!==shape+'|'+material+'|'+tone+'|'+mode;latest=shape+'|'+material+'|'+tone+'|'+mode;
 const hasGeometry=!!source.querySelector('#realMirrorClip > *');
 mirror.classList.toggle('preview-fallback',!hasGeometry);
 model.innerHTML=markup;model.setAttribute('viewBox','0 0 170 240');
 // Show the selected luminous strips on the actual mirror geometry.
 const stripes=checked('mirror-sand')?.value==='stripes';
 if(stripes){
   const clip=source.querySelector('#realMirrorClip > *');
   if(clip){try{
     const b=clip.getBBox(), cm=Math.max(.1,Math.min(30,Number(($('#atelier-stripe-width')?.value||$('#owner-stripe-w')?.value||'3').replace(',','.'))||3));
     const band=Math.min(b.width*.22,Math.max(3,b.width*cm/(w/10)));
     const layout=$('#atelier-stripe-layout')?.value||$('#owner-side-preset')?.value||'lr';
     const rect=(x,y,rw,rh)=>'<rect x="'+x+'" y="'+y+'" width="'+rw+'" height="'+rh+'"/>';
     let bands=''; const inset=Math.max(2,band*.7);
     const selectedSide=id=>!$(id)||$(id).checked;
     if((layout==='lr'||layout==='p')&&selectedSide('#owner-side-l'))bands+=rect(b.x+inset,b.y+inset,band,b.height-2*inset);
     if((layout==='lr'||layout==='p')&&selectedSide('#owner-side-r'))bands+=rect(b.x+b.width-inset-band,b.y+inset,band,b.height-2*inset);
     if((layout==='tb'||layout==='p')&&selectedSide('#owner-side-t'))bands+=rect(b.x+inset,b.y+inset,b.width-2*inset,band);
     if((layout==='tb'||layout==='p')&&selectedSide('#owner-side-b'))bands+=rect(b.x+inset,b.y+b.height-inset-band,b.width-2*inset,band);
     const g=document.createElementNS('http://www.w3.org/2000/svg','g');
     const color=light?({warm:'#ffe3aa',neutral:'#f7f8f0',cold:'#d9ecff'}[tone]||'#ffe3aa'):'#d9d5cd';
     g.innerHTML='<g clip-path="url(#motion_realMirrorClip)" class="sand-stripes '+(light?'sand-stripes--lit':'')+'" fill="'+color+'" stroke="#fff8e8" stroke-width=".28">'+bands+'</g>';
     model.appendChild(g);
   }catch(_){}}
 }
 else if(checked('mirror-sand')?.value==='matte'){
   const clip=source.querySelector('#realMirrorClip > *');
   if(clip){try{const b=clip.getBBox(),g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<rect x="'+b.x+'" y="'+b.y+'" width="'+b.width+'" height="'+b.height+'" clip-path="url(#motion_realMirrorClip)" fill="#f3f0e8" opacity=".48"/>';model.appendChild(g);}catch(_){}}
 }else if(checked('mirror-sand')?.value==='pattern'){
   const clip=source.querySelector('#realMirrorClip > *');
   if(clip){try{const b=clip.getBBox(),g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<path d="M '+(b.x+b.width*.22)+' '+(b.y+b.height*.75)+' Q '+(b.x+b.width*.72)+' '+(b.y+b.height*.53)+' '+(b.x+b.width*.4)+' '+(b.y+b.height*.25)+'" clip-path="url(#motion_realMirrorClip)" fill="none" stroke="#e9e5dc" stroke-width="3" opacity=".8"/>';model.appendChild(g);}catch(_){}}
 }

 try{let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;source.querySelectorAll('#realMirrorClip > *').forEach(el=>{const b=el.getBBox();minX=Math.min(minX,b.x);minY=Math.min(minY,b.y);maxX=Math.max(maxX,b.x+b.width);maxY=Math.max(maxY,b.y+b.height);});if(Number.isFinite(minX)&&maxX>minX)model.setAttribute('viewBox',[minX-2,minY-2,maxX-minX+4,maxY-minY+4].join(' '));}catch(_){}
 if(changed&&!reduced.matches&&model.animate)model.animate([{opacity:.35,filter:'blur(1.5px)'},{opacity:1,filter:'blur(0px)'}],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'});
}
const observer=new MutationObserver(()=>{cancelAnimationFrame(changeTimer);changeTimer=requestAnimationFrame(render);});observer.observe(source,{childList:true,subtree:false});
function focusPreview(key,action,origin){
 const position=captureOrigin(origin);
 stopVisit();
 if(action)action();
 render();
 if(window.MIRROR_APP_MODE)return;
 if(window.parent!==window){
   window.parent.postMessage({type:'mirror-focus-preview',top:stage.getBoundingClientRect().top},location.origin);
   window.dispatchEvent(new CustomEvent('mirror-preview-applied',{detail:{id:'stage',changes:[key]}}));
   return;
 }
 const current={position,key,timer:0,frame:0,savedStyle:null,returning:false};
 visit=current;
 // Let the normal calculation and the form's mobile scroll correction settle first.
 current.frame=requestAnimationFrame(()=>{if(visit!==current)return;
   current.frame=requestAnimationFrame(()=>{if(visit!==current)return;
     window.dispatchEvent(new Event('mirror-preview-start'));
     const root=document.documentElement;
     current.savedStyle={behavior:root.style.scrollBehavior,anchor:root.style.overflowAnchor};
     root.style.scrollBehavior='auto';root.style.overflowAnchor='none';
     render();
     const top=stage.getBoundingClientRect().top+window.scrollY-18;
     if(Math.abs(top-window.scrollY)<75){
       window.dispatchEvent(new CustomEvent('mirror-preview-applied',{detail:{id:'stage',changes:[key]}}));
       stopVisit();return;
     }
     const button=getPreviewBackButton();button.hidden=false;placePreviewBackButton();
     scrollWithinVisit(current,top,()=>{
       if(visit!==current)return;
       render();
       window.dispatchEvent(new CustomEvent('mirror-preview-applied',{detail:{id:'stage',changes:[key]}}));
       // Count the viewing time from arrival, not from the click.
       current.timer=setTimeout(()=>returnFromPreview(current),PREVIEW_HOLD_MS);
     });
   });
 });
}
const previewNames=new Set(['shape','material','light','light-mode','light-type','clr','mirror-sand','face-frame','facet']);
const recalculateNames=new Set(['shape','material','light','clr','mirror-sand','face-frame']);
// Native change preserves keyboard accessibility and commits a radio selection
// before any scrolling. Keep the existing live mirror instead of inserting a photo gallery.
document.addEventListener('click',event=>{
 if(event.target.matches('#quote-form input[name="face-frame"]'))event.stopPropagation();
},true);
form.addEventListener('input',event=>{if(['width','height','height2','atelier-stripe-width','owner-stripe-w'].includes(event.target.id))requestAnimationFrame(render);});
form.addEventListener('change',event=>{
 requestAnimationFrame(render);
 const input=event.target;
 if(!event.isTrusted||input.disabled)return;
 const visualRadio=input.type==='radio'&&previewNames.has(input.name);
 const visualDetail=input.id==='atelier-stripe-layout'||input.id==='owner-side-preset'||input.id?.startsWith('owner-side-')||input.id==='shelf-enabled'||input.classList.contains('atelier-size-slider');
 if(!visualRadio&&!visualDetail)return;
 focusPreview(visualRadio?input.name:input.id||'size',()=>{
   if(recalculateNames.has(input.name)&&window.calculateMirrorInPlace)window.calculateMirrorInPlace();
 },input);
});
form.addEventListener('click',event=>{
 const button=event.target.closest('.stepper-btn');
 if(button&&!button.disabled)focusPreview('size',null,button);
});
window.addEventListener('mirror-preview-request',event=>focusPreview(event.detail.key,null,event.detail.origin));
$('#brightness').addEventListener('input',event=>{$('#brightnessValue').textContent=event.target.value+'%';});
$('#brightness').addEventListener('change',()=>focusPreview('brightness',()=>{document.documentElement.style.setProperty('--led-power',Number($('#brightness').value)/100);ignite(stage,stage.classList.contains('lit'));},$('#brightness')));
$('#replayLight').onclick=()=>focusPreview('light',()=>{
 const mode=checked('light-mode');
 if(mode?.value==='off'){
   const input=form.querySelector('[name="light-mode"][value="floating"]');
   input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));
 }else if(!mode){
   const input=form.querySelector('[name="light"][value="on"]');
   input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));
 }
 render();ignite(stage,true);
},$('#replayLight'));
$('#heroLight').onclick=function(){const on=this.getAttribute('aria-pressed')!=='true';this.setAttribute('aria-pressed',on);$('#heroRoom').classList.toggle('lit',on);ignite($('#heroRoom'),on);};
window.addEventListener('mirror-preview-applied',event=>{if(event.detail.id==='stage')setTimeout(()=>ignite(stage,stage.classList.contains('lit')),650);});
window.addEventListener('resize',render);
// Preserve all routes to the calculator and show its live preview first.
document.addEventListener('click',event=>{const link=event.target.closest('a[href="#calculator"],a[href="#quote-form"]');if(!link||event.button!==0)return;event.preventDefault();event.stopImmediatePropagation();form.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});},true);
if('IntersectionObserver'in window){const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('motion-visible');reveal.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.section-head,.product,.project,.avito-review').forEach(el=>reveal.observe(el));}
render();
})();
