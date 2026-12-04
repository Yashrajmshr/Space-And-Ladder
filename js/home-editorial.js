(function(){'use strict';var v=document.getElementById('homeAboutFilm');if(!v)return;var mq=window.matchMedia('(prefers-reduced-motion: reduce)'),visible=!('IntersectionObserver'in window),failed=false;function update(){if(!visible||document.hidden||mq.matches||failed||navigator.connection&&navigator.connection.saveData){v.pause();return;}if(!v.getAttribute('src'))v.src=v.dataset.src;v.play().catch(function(){});}v.addEventListener('playing',function(){v.classList.add('is-playing');});v.addEventListener('error',function(){failed=true;v.classList.remove('is-playing');v.hidden=true;});if('IntersectionObserver'in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;update();},{threshold:.25}).observe(v);document.addEventListener('visibilitychange',update);if(mq.addEventListener)mq.addEventListener('change',update);else if(mq.addListener)mq.addListener(update);update();})();

/* Run trust counter and each benefit's entrance once when visible. */
(function(){
 'use strict';
 var section=document.getElementById('why-us');
 if(!section||!('IntersectionObserver' in window))return;
 var reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches)return;
 var nodes=section.querySelectorAll('.home-why-trust-item,.home-why-item');
 function count(node){
  var target=Number(node.dataset.count);
  if(!Number.isFinite(target)||target<=0)return;
  var start=null,final=target.toLocaleString('en-IN')+'+';
  function frame(t){
   if(reduced.matches||document.hidden){node.textContent=final;return;}
   if(start===null)start=t;
   var p=Math.min(1,(t-start)/1350),n=Math.round(target*(1-Math.pow(1-p,3)));
   node.textContent=n.toLocaleString('en-IN')+'+';
   if(p<1)requestAnimationFrame(frame);else node.textContent=final;
  }
  requestAnimationFrame(frame);
 }
 var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
   if(!entry.isIntersecting)return;
   var item=entry.target;
   item.classList.add('why-entered');
   var counter=item.querySelector('[data-count]');
   if(counter&&!reduced.matches)count(counter);
   observer.unobserve(item);
  });
 },{threshold:.18});
 nodes.forEach(function(node,i){node.style.setProperty('--why-delay',(i%3*90)+'ms');observer.observe(node);});
})();


(function(){
 'use strict';
 var process=document.getElementById('process');
 if(!process||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
   if(!entry.isIntersecting)return;
   entry.target.classList.add('process-entered');
   observer.unobserve(entry.target);
  });
 },{threshold:.18});
 process.querySelectorAll('.process-stage').forEach(function(stage,i){stage.style.setProperty('--process-delay',(i*85)+'ms');observer.observe(stage);});
})();
