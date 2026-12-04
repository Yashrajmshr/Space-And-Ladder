(function(){
  'use strict';
  var mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  var root=document.querySelector('.hero__film-slideshow');
  if(root){
    var films=root.dataset.films.trim().split(/\s+/).filter(Boolean);
    var slides=Array.from(root.querySelectorAll('video'));
    var visible=!('IntersectionObserver' in window),active=null,pending=null,index=-1,failed=new Set(),timer=0,deadline=0,fade=0;
    function enabled(){return visible&&!document.hidden&&!mq.matches;}
    function clearClock(){clearTimeout(timer);timer=0;}
    function clearDeadline(){clearTimeout(deadline);deadline=0;}
    function nextIndex(){for(var i=1;i<=films.length;i++){var n=(index+i)%films.length;if(!failed.has(n)&&(!active||n!==active.filmIndex))return n;}return -1;}
    function schedule(){clearClock();if(enabled()&&active&&!pending){if(nextIndex()<0){active.loop=true;active.play().catch(function(){});return;}timer=setTimeout(advance,8000);}}
    function advance(){
      clearClock();if(!enabled()||pending)return;
      var n=nextIndex();if(n<0){if(active){active.loop=true;active.play().catch(function(){});}return;}
      var incoming=slides.find(function(v){return v!==active;});if(!incoming)return;
      index=n;pending=incoming;incoming.filmIndex=n;
      incoming.loop=false;incoming.muted=true;
      incoming.classList.remove('is-active','is-incoming');
      incoming.src=films[n];incoming.load();
      clearDeadline();deadline=setTimeout(function(){if(pending===incoming)skip(incoming);},15000);
      incoming.play().catch(function(){if(pending===incoming&&enabled())skip(incoming);});
    }
    function skip(v){
      if(pending!==v)return;
      clearDeadline();failed.add(v.filmIndex);pending=null;v.pause();v.classList.remove('is-incoming','is-active');
      v.removeAttribute('src');v.load();if(enabled())advance();
    }
    function show(v){
      if(pending!==v||!enabled())return;
      clearDeadline();clearClock();
      var outgoing=active;active=v;pending=null;
      v.classList.add('is-incoming');
      clearTimeout(fade);
      fade=setTimeout(function(){
        if(outgoing){outgoing.classList.remove('is-active','is-incoming');outgoing.pause();outgoing.removeAttribute('src');outgoing.load();}
        v.classList.add('is-active');v.classList.remove('is-incoming');schedule();
      },800);
    }
    slides.forEach(function(v){
      v.addEventListener('playing',function(){show(v);});
      v.addEventListener('error',function(){if(pending===v){skip(v);}else if(active===v){failed.add(v.filmIndex);active=null;v.classList.remove('is-active','is-incoming');clearClock();if(enabled()&&!pending)advance();}});
      v.addEventListener('ended',function(){if(active===v&&enabled()&&!pending){if(nextIndex()>=0)advance();else{v.loop=true;v.play().catch(function(){});}}});
    });
    function update(){
      if(!enabled()){clearClock();clearDeadline();slides.forEach(function(v){v.pause();});return;}
      if(active)active.play().catch(function(){});
      if(pending){var v=pending;clearDeadline();deadline=setTimeout(function(){if(pending===v)skip(v);},15000);v.play().catch(function(){if(pending===v&&enabled())skip(v);});}
      else if(active)schedule();else advance();
    }
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;update();},{threshold:.1}).observe(root);
    if(mq.addEventListener)mq.addEventListener('change',update);else if(mq.addListener)mq.addListener(update);
    document.addEventListener('visibilitychange',update);update();
  }
  var closing=document.getElementById('closingFilm');
  if(closing){
    var visibleClosing=!('IntersectionObserver' in window),failedClosing=false;
    function updateClosing(){if(failedClosing||mq.matches||!visibleClosing||document.hidden){closing.pause();return;}if(!closing.getAttribute('src'))closing.src=closing.dataset.src;closing.play().catch(function(){});}
    closing.addEventListener('playing',function(){closing.classList.add('is-playing');});
    closing.addEventListener('error',function(){failedClosing=true;closing.hidden=true;closing.classList.remove('is-playing');});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){visibleClosing=e[0].isIntersecting;updateClosing();},{threshold:.1}).observe(closing);
    if(mq.addEventListener)mq.addEventListener('change',updateClosing);else if(mq.addListener)mq.addListener(updateClosing);
    document.addEventListener('visibilitychange',updateClosing);updateClosing();
  }
})();