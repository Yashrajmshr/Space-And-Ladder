(function(){
'use strict';
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.gallery-chapter .gallery-expanded,.sl-video-rail').forEach(function(rail){
 if(!rail.classList.contains('sl-video-rail'))rail.classList.add('sl-design-rail');
 var cards=Array.from(rail.children);if(!cards.length)return;
 if(rail.classList.contains('sl-video-rail')){
  if('IntersectionObserver' in window&&!reduce.matches){var filmObserver=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('sl-rail-enter');filmObserver.unobserve(e.target);}});},{threshold:.15});cards.forEach(function(c){filmObserver.observe(c);});}
  return;
 }
 var controls=document.createElement('div');controls.className='sl-gallery-controls';
 controls.innerHTML='<span class="sl-gallery-position" aria-live="off"></span><button type="button" aria-label="Previous designs">←</button><button type="button" aria-label="Next designs">→</button>';
 rail.before(controls);rail.tabIndex=0;rail.setAttribute('aria-label',rail.closest('.gallery-chapter')?.querySelector('h3')?.textContent||'Reference videos');
 var buttons=controls.querySelectorAll('button'),position=controls.querySelector('span');
 function sync(){var max=rail.scrollWidth-rail.clientWidth;buttons[0].disabled=rail.scrollLeft<=2;buttons[1].disabled=rail.scrollLeft>=max-2;var left=rail.getBoundingClientRect().left;var index=cards.findIndex(function(c){return c.getBoundingClientRect().right>left+10});position.textContent=String(Math.max(0,index)+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');}
 function move(dir){rail.scrollBy({left:dir*rail.clientWidth*.85,behavior:reduce.matches?'instant':'smooth'});}
 buttons[0].onclick=function(){move(-1)};buttons[1].onclick=function(){move(1)};
 rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();
 if('IntersectionObserver' in window&&!reduce.matches){var observer=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('sl-rail-enter');observer.unobserve(e.target)}})},{threshold:.15});cards.forEach(function(c){observer.observe(c)});}
});
var videos=Array.from(document.querySelectorAll('.sl-video-card video'));
var visible=new Set();
function syncFilms(){videos.forEach(function(v){if(!document.hidden&&!reduce.matches&&visible.has(v)){v.muted=true;v.play().catch(function(){});}else v.pause();});}
if('IntersectionObserver' in window){var vo=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);});syncFilms();},{threshold:.35});videos.forEach(function(v){vo.observe(v);});}
else{videos.forEach(function(v){visible.add(v);});syncFilms();}
document.addEventListener('visibilitychange',syncFilms);
if(reduce.addEventListener)reduce.addEventListener('change',syncFilms);

})();