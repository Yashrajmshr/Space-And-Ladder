(function(){
'use strict';
var root=document.documentElement, mq=window.matchMedia('(prefers-reduced-motion: reduce)');
var stories=Array.from(document.querySelectorAll('.story-track')), heroes=Array.from(document.querySelectorAll('.film-hero,.collection-hero')), cards=Array.from(document.querySelectorAll('.portfolio-card'));
if(!stories.length&&!heroes.length&&!cards.length)return;
var queued=false;
function clamp(v){return Math.min(1,Math.max(0,v));}
function ease(v){return v*v*(3-2*v);}
function put(el,key,v){el.style.setProperty(key,String(v));}
function render(){
queued=false;if(mq.matches)return;var h=window.innerHeight||1;
stories.forEach(function(el){var b=el.getBoundingClientRect();if(b.bottom<0||b.top>h)return;var p=clamp(-b.top/Math.max(1,b.height-h));var q=ease(p);put(el,'--story-scale',(1+q*.10).toFixed(4));put(el,'--story-title-opacity',(1-ease(clamp((p-.18)/.57))*.85).toFixed(3));put(el,'--story-title-y',(-48*q).toFixed(1)+'px');});
heroes.forEach(function(el){var b=el.getBoundingClientRect();if(b.bottom<0||b.top>h)return;var p=ease(clamp(-b.top/Math.max(1,b.height)));put(el,'--hero-scale',(1+p*.10).toFixed(4));put(el,'--hero-opacity',(1-p*.80).toFixed(3));put(el,'--hero-y',(-40*p).toFixed(1)+'px');});
cards.forEach(function(el){var b=el.getBoundingClientRect();if(b.bottom<0||b.top>h)return;var p=clamp((h-b.top)/(h+b.height));put(el,'--card-scale',(1.12-p*.05).toFixed(4));put(el,'--card-y',((p-.5)*24).toFixed(1)+'px');});
}
function request(){if(!queued){queued=true;window.requestAnimationFrame(render);}}
function preference(){root.classList.toggle('has-story-motion',!mq.matches);request();}
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request,{passive:true});if(mq.addEventListener)mq.addEventListener('change',preference);else if(mq.addListener)mq.addListener(preference);preference();
})();