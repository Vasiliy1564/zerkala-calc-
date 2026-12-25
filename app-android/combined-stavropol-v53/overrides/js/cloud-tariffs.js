/* Cloud tariff sync; offline fallback and last known tariff are kept in WebView. */
(function(w,d){
'use strict';
var KEY='zerkalopro.stavropol.cloud-prices.v1', lastAttempt=0, pending=false, tag=null, timer=null;
var defaults={"version":2026122401,"sheet":1650,"edge":150,"curvedSheetMultiplier":1.12,"lightMultiplier":2.5,"unlitMultiplier":2};
var source='offline', current=defaults;
function valid(x){
 return x&&Number.isInteger(x.version)&&x.version>0&&
 Number.isFinite(x.sheet)&&x.sheet>0&&x.sheet<=100000&&
 Number.isFinite(x.edge)&&x.edge>0&&x.edge<=10000&&
 Number.isFinite(x.curvedSheetMultiplier)&&x.curvedSheetMultiplier>=1&&x.curvedSheetMultiplier<=5&&
 Number.isFinite(x.lightMultiplier)&&x.lightMultiplier>=1&&x.lightMultiplier<=10&&
 Number.isFinite(x.unlitMultiplier)&&x.unlitMultiplier>=1&&x.unlitMultiplier<=10;
}
function status(){
 var el=d.getElementById('cloud-tariff-status'),host=d.getElementById('quote-form');
 if(!el&&host){el=d.createElement('p');el.id='cloud-tariff-status';el.setAttribute('role','status');el.style.cssText='font-size:12px;opacity:.8;margin:0 0 10px';host.prepend(el);}
 if(el)el.textContent=source==='cloud'?'Тарифы обновлены из облака':source==='cache'?'Сохранённые тарифы (офлайн)':'Встроенные тарифы (офлайн)';
}
function apply(x,s){
 if(!valid(x)||x.version<current.version)return false;
 current=Object.freeze({version:x.version,sheet:x.sheet,edge:x.edge,curvedSheetMultiplier:x.curvedSheetMultiplier,lightMultiplier:x.lightMultiplier,unlitMultiplier:x.unlitMultiplier});
 source=s;w.MirrorCloudTariffs=current;status();
 if(typeof w.calculateMirrorInPlace==='function')w.calculateMirrorInPlace();
 return true;
}
apply(defaults,'offline');
try{var cached=JSON.parse(w.localStorage.getItem(KEY)||'null');if(cached)apply(cached,'cache');}catch(e){}
function finish(){pending=false;if(timer!==null){w.clearTimeout(timer);timer=null;}if(tag){tag.remove();tag=null;}}
w.MirrorReceiveCloudTariffs=function(x){if(apply(x,'cloud')){try{w.localStorage.setItem(KEY,JSON.stringify(current));}catch(e){}}finish();};
function refresh(){
 if(pending||Date.now()-lastAttempt<60000)return;
 pending=true;lastAttempt=Date.now();
 tag=d.createElement('script');tag.async=true;tag.src='https://zerkalo-pro-stavropol.ru/app-update/tariffs.js?t='+lastAttempt;
 tag.onerror=finish;tag.onload=finish;
 timer=w.setTimeout(finish,5000);d.head.appendChild(tag);
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){status();refresh();},{once:true});else{status();refresh();}
w.setInterval(function(){if(!d.hidden)refresh();},60000);
w.addEventListener('online',function(){lastAttempt=0;refresh();});
d.addEventListener('visibilitychange',function(){if(!d.hidden)refresh();});
})(window,document);
