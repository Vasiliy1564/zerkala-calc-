/* Stavropol cloud price sync. Last validated prices are available offline. */
(function(w,d){
'use strict';
var KEY='zerkalopro.stavropol.cloud-prices.v1', lastAttempt=0, pending=false, tag=null, timer=null;
var defaults={"version":2026122601,"sheet":1650,"edge":150,"curvedSheetMultiplier":1.12,"lightMultiplier":2.5,"unlitMultiplier":2,"faceFrameRates":{"white":400,"black":400,"gold":450,"aluminum":300,"silver":400,"bronze":450,"champagne":450,"chocolate":400,"telegrey1":400,"telegrey2":400,"telegrey4":400,"concrete557":550,"concrete558":550,"concrete3":550}};
var source='offline', current=null, release=null;
var base='https://zerkalo-pro-stavropol.ru/app-update/';
function range(x,min,max){return Number.isFinite(x)&&x>=min&&x<=max;}
function valid(x){
 return x&&Number.isSafeInteger(x.version)&&x.version>0&&
 range(x.sheet,1,100000)&&range(x.edge,1,10000)&&
 range(x.curvedSheetMultiplier,1,5)&&range(x.lightMultiplier,1,10)&&range(x.unlitMultiplier,1,10)&&
 (x.faceFrameRates===undefined||(x.faceFrameRates&&Object.keys(defaults.faceFrameRates).every(function(k){
 return Object.prototype.hasOwnProperty.call(x.faceFrameRates,k)&&range(x.faceFrameRates[k],1,10000);
 })));
}
function status(){
 var el=d.getElementById('cloud-tariff-status'),host=d.getElementById('quote-form');
 if(!el&&host){el=d.createElement('p');el.id='cloud-tariff-status';el.setAttribute('role','status');el.style.cssText='font-size:12px;opacity:.8;margin:0 0 10px';host.prepend(el);}
 if(el)el.textContent=source==='cloud'?'Облачные тарифы актуальны':source==='cache'?'Сохранённые тарифы (офлайн)':'Встроенные тарифы (офлайн)';
 if(current)d.querySelectorAll('[data-frame-rate]').forEach(function(n){var rate=current.faceFrameRates[n.getAttribute('data-frame-rate')];if(rate!==undefined)n.textContent=rate+' ₽/м';});
 var link=d.getElementById('cloud-apk-release');
 if(!link&&host){link=d.createElement('a');link.id='cloud-apk-release';link.target='_blank';link.rel='noopener noreferrer';link.style.cssText='display:block;margin:0 0 12px;font-weight:600';host.prepend(link);}
 if(link){
  link.hidden=!release;link.style.display=release?'block':'none';
  if(release){link.href=release.url;link.textContent='Скачать обновление приложения '+release.versionName;}
  else link.removeAttribute('href');
 }
}
function apply(x,s){
 if(!valid(x)||(current&&x.version<current.version))return false;
 var rates={};Object.keys(defaults.faceFrameRates).forEach(function(k){rates[k]=x.faceFrameRates?x.faceFrameRates[k]:defaults.faceFrameRates[k];});
 current=Object.freeze({version:x.version,sheet:x.sheet,edge:x.edge,curvedSheetMultiplier:x.curvedSheetMultiplier,lightMultiplier:x.lightMultiplier,unlitMultiplier:x.unlitMultiplier,faceFrameRates:Object.freeze(rates)});
 source=s;w.MirrorCloudTariffs=current;status();
 if(typeof w.calculateMirrorInPlace==='function')w.calculateMirrorInPlace();
 return true;
}
function acceptRelease(x){
 var build=w.MirrorAppBuild;
 if(!build||build.packageName!=='ru.zerkalopro.stavropolcalculator.v53'||!Number.isSafeInteger(build.versionCode))return null;
 if(!x||x.packageName!==build.packageName||!Number.isSafeInteger(x.versionCode)||x.versionCode<=build.versionCode||
 typeof x.versionName!=='string'||!/^\d+(?:\.\d+){1,3}$/.test(x.versionName)||typeof x.url!=='string'||
 !/^https:\/\/zerkalo-pro-stavropol\.ru\/app-update\/releases\/[A-Za-z0-9._-]+\.apk$/.test(x.url))return null;
 return {versionCode:x.versionCode,versionName:x.versionName,url:x.url};
}
apply(defaults,'offline');
try{var cached=JSON.parse(w.localStorage.getItem(KEY)||'null');if(cached)apply(cached,'cache');}catch(e){}
function finish(){pending=false;if(timer!==null){w.clearTimeout(timer);timer=null;}if(tag){tag.remove();tag=null;}}
function failed(){if(source==='cloud'){source='cache';status();}finish();}
w.MirrorReceiveCloudTariffs=function(x){if(apply(x,'cloud')){try{w.localStorage.setItem(KEY,JSON.stringify(current));}catch(e){}release=acceptRelease(x.release);status();finish();}else failed();};
function refresh(){
 if(pending||Date.now()-lastAttempt<60000||w.navigator&&w.navigator.onLine===false)return;
 pending=true;lastAttempt=Date.now();
 tag=d.createElement('script');tag.async=true;tag.src=base+'tariffs.js?t='+lastAttempt;
 tag.onerror=failed;tag.onload=function(){if(pending)failed();};
 timer=w.setTimeout(failed,5000);d.head.appendChild(tag);
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){status();refresh();},{once:true});else{status();refresh();}
w.addEventListener('online',function(){lastAttempt=0;refresh();});
w.addEventListener('offline',function(){if(source==='cloud'){source='cache';status();}release=null;status();finish();});
d.addEventListener('visibilitychange',function(){if(!d.hidden)refresh();});
w.setInterval(function(){if(!d.hidden)refresh();},60000);
})(window,document);
