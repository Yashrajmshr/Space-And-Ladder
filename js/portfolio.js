(function(){
  'use strict';
  var mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  var root=document.querySelector('.hero__film-slideshow');
  if(root){
    var films=root.dataset.films.trim().split(/\s+/).filter(Boolean), slides=Array.from(root.querySelectorAll('video'));
    var visible=!('IntersectionObserver' in window),active=null,pending=null,failed=new Set(),timer=0,deadline=0,fade=0,fading=false,paused=false;
    var labels=['Kitchen','Wardrobe','TV panel','Vanity','Living area'];
    var controls=document.createElement('div');controls.className='sl-hero-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Hero video slideshow');
    var buttons=films.map(function(_,i){var b=document.createElement('button');b.type='button';b.dataset.slide=i;b.setAttribute('aria-label','Show '+(labels[i]||'film '+(i+1)));b.onclick=function(){if(!fading&&enabled()&&!failed.has(i)&&(!active||active.filmIndex!==i)){if(pending)cancelPending();advance(i);}};controls.append(b);return b;});
    var pause=document.createElement('button');pause.type='button';pause.className='sl-film-pause';pause.textContent='Pause';pause.onclick=function(){paused=!paused;pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Play hero slideshow':'Pause hero slideshow');update();};controls.append(pause);root.parentNode.append(controls);
    function enabled(){return visible&&!document.hidden&&!mq.matches&&!paused;}
    function clock(){clearTimeout(timer);timer=0;}
    function timeout(){clearTimeout(deadline);deadline=0;}
    function next(){var start=active?active.filmIndex:-1;for(var i=1;i<=films.length;i++){var n=(start+i)%films.length;if(!failed.has(n)&&(!active||n!==start))return n;}return -1;}
    function indicators(){buttons.forEach(function(b,i){b.setAttribute('aria-current',String(!!active&&active.filmIndex===i));b.disabled=failed.has(i)||fading||paused;});controls.hidden=mq.matches||failed.size===films.length;}
    function release(v){v.pause();v.classList.remove('is-active','is-incoming');v.removeAttribute('src');v.load();}
    function cancelPending(){var v=pending;pending=null;timeout();if(v)release(v);}
    function schedule(){clock();if(enabled()&&active&&!pending&&!fading&&next()>=0)timer=setTimeout(function(){advance();},11000);}
    function watch(v){timeout();deadline=setTimeout(function(){if(pending===v)skip(v);},15000);v.play().catch(function(){if(pending===v&&enabled())skip(v);});}
    function advance(target){clock();if(!enabled()||pending||fading)return;var n=typeof target==='number'?target:next();if(n<0)return;var v=slides.find(function(x){return x!==active;});if(!v)return;pending=v;v.filmIndex=n;v.loop=true;v.muted=true;v.preload='metadata';v.src=films[n];v.load();watch(v);}
    function skip(v){if(pending!==v)return;failed.add(v.filmIndex);cancelPending();indicators();if(enabled())advance();}
    function show(v){if(pending!==v||!enabled())return;timeout();clock();var outgoing=active;active=v;pending=null;fading=true;v.classList.add('is-incoming');indicators();clearTimeout(fade);fade=setTimeout(function(){if(outgoing)release(outgoing);v.classList.add('is-active');v.classList.remove('is-incoming');fading=false;indicators();schedule();},1250);}
    slides.forEach(function(v){v.addEventListener('playing',function(){show(v);});v.addEventListener('error',function(){if(pending===v)skip(v);else if(active===v){failed.add(v.filmIndex);if(fading){clearTimeout(fade);fading=false;slides.filter(function(x){return x!==v;}).forEach(release);}active=null;release(v);indicators();if(enabled()&&!pending)advance();}});});
    function update(){indicators();if(!enabled()){clock();timeout();slides.forEach(function(v){v.pause();});return;}if(active)active.play().catch(function(){});if(pending)watch(pending);else if(active)schedule();else advance();}
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;update();},{threshold:.1}).observe(root);
    if(mq.addEventListener)mq.addEventListener('change',update);else if(mq.addListener)mq.addListener(update);
    document.addEventListener('visibilitychange',update);
    if(navigator.connection&&navigator.connection.saveData){paused=true;pause.textContent='Play';pause.setAttribute('aria-label','Play hero slideshow');}
    update();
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