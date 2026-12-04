(function(){
'use strict';
var nav=document.querySelector('.nav'),links=nav&&nav.querySelector('.nav__links'),actions=nav&&nav.querySelector('.nav__actions');
if(document.getElementById('home'))document.body.classList.add('sl-home');
if(nav&&window.scrollY>12)nav.classList.add('nav--scrolled');
var categories=[['Kitchen','kitchen-gallery.html','kitchen-card.jpg'],['Wardrobe','wardrobe-gallery.html','wardrobe-card.jpg'],['TV Panel','tv-panel-gallery.html','tv-card.jpg'],['Vanities','vanities-gallery.html','vanity-card.jpg']];
if(nav&&links){
 var trigger=document.createElement('button');trigger.type='button';trigger.className='sl-nav-trigger';trigger.textContent='Collections ▾';trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','slMegaMenu');
 var menu=document.createElement('div');menu.id='slMegaMenu';menu.className='sl-megamenu';menu.hidden=true;
 categories.forEach(function(c){var a=document.createElement('a'),img=document.createElement('img');a.href=c[1];img.src='images/'+c[2];img.alt='';img.loading='lazy';a.append(img,document.createTextNode(c[0]+' →'));menu.append(a);});
 links.append(trigger);nav.append(menu);
 function open(value){menu.hidden=!value;trigger.setAttribute('aria-expanded',String(value));nav.classList.toggle('sl-menu-open',value);}
 trigger.addEventListener('click',function(){open(menu.hidden);});document.addEventListener('click',function(e){if(!nav.contains(e.target))open(false);});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){open(false);trigger.focus();}});window.addEventListener('resize',function(){if(innerWidth<=1390)open(false);});
}
if(actions){
 var studio=document.createElement('a');studio.href='studio.html';studio.className='sl-studio-nav';studio.textContent='Design studio';studio.setAttribute('aria-label','Open design studio');actions.prepend(studio);
 var mobile=document.querySelector('.mobile-menu');if(mobile){var ml=document.createElement('a');ml.href='studio.html';ml.textContent='Design studio';mobile.insertBefore(ml,mobile.querySelector('.mobile-menu__contact'));}
 var theme=document.createElement('button');theme.className='sl-theme sl-theme-icon';theme.type='button';theme.setAttribute('aria-label','Switch color theme');actions.prepend(theme);
 function setTheme(dark){document.documentElement.dataset.slTheme=dark?'dark':'light';theme.innerHTML=dark?'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z"/></svg>';theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');theme.title=dark?'Switch to light mode':'Switch to dark mode';theme.setAttribute('aria-pressed',String(dark));try{localStorage.setItem('sl_theme',dark?'dark':'light');}catch(e){}}
 var dark=false;try{dark=localStorage.getItem('sl_theme')==='dark';}catch(e){}setTheme(dark);theme.addEventListener('click',function(){setTheme(document.documentElement.dataset.slTheme!=='dark');});
}
if(document.querySelector('.footer')){
 var wa=document.createElement('a');wa.className='sl-whatsapp';wa.href='https://wa.me/919599344577?text='+encodeURIComponent('Hello Space & Ladder, I would like to discuss an interior project.');wa.target='_blank';wa.rel='noopener noreferrer';wa.setAttribute('aria-label','Open WhatsApp consultation');wa.title='WhatsApp consultation';wa.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.9 7.3L3 20l1.3-4.4A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M9 7.5c-.5-.4-1.2-.1-1.5.5-1 2.2 2.8 6.4 5.1 7.1 1.1.3 2.2-.2 2.7-1.3.2-.4-.1-.7-.5-.9l-1.5-.7c-.4-.2-.7-.1-.9.2l-.6.7c-1.5-.7-2.5-1.7-3.1-3l.7-.7c.3-.3.2-.5.1-.8Z"/></svg>';document.body.append(wa);
}
document.querySelectorAll('.sl-before').forEach(function(el){var range=el.querySelector('input'),rect=el.querySelector('.sl-after-clip');if(!range||!rect)return;function change(){rect.setAttribute('width',String(Number(range.value)*6));}range.addEventListener('input',change);change();});
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
if(!reduce.matches){
 var intro=document.querySelector('.portfolio-page-intro .container,.config-header,.collection-hero__text');
 if(intro)intro.classList.add('sl-soft-reveal');
 document.querySelectorAll('.gallery-expanded__image img,.sl-megamenu img').forEach(function(img){if(!img.complete)img.addEventListener('load',function(){if(!reduce.matches)img.classList.add('sl-image-loaded');},{once:true});});
}
var studioFooter=document.querySelector('.footer__bottom-links');if(studioFooter){var discovery=document.createElement('a');discovery.href='discovery.html';discovery.textContent='Design discovery';studioFooter.prepend(discovery);}
document.querySelectorAll('.gallery-expanded__image img,.studio-image-wrap img,.layout-choice__img img').forEach(function(img){if(img.complete||reduce.matches)return;img.classList.add('sl-media-pending');function ready(){img.classList.remove('sl-media-pending');img.classList.add('sl-media-ready');}img.addEventListener('load',ready,{once:true});img.addEventListener('error',ready,{once:true});});
var favKey='sl_favourites_v1';
 function favourites(){try{var list=JSON.parse(localStorage.getItem(favKey)||'[]');return Array.isArray(list)?list:[];}catch(e){return [];}}
 document.querySelectorAll('.gallery-expanded__image').forEach(function(a){
 var img=a.querySelector('img'),card=a.closest('figure');if(!img||!card)return;
 var src=img.getAttribute('src'),title=img.getAttribute('alt')||'Design reference';
 var b=document.createElement('button');b.type='button';b.className='sl-favourite';b.setAttribute('aria-label','Save '+title+' to your catalogue');
 function refresh(){var yes=favourites().some(function(x){return x.src===src;});b.textContent=yes?'Saved ✓':'Save +';b.setAttribute('aria-pressed',String(yes));}
 b.onclick=function(){var items=favourites(),idx=items.findIndex(function(x){return x.src===src;});if(idx>=0)items.splice(idx,1);else items.push({src:src,title:title,category:document.title.split('|')[0].trim()});try{localStorage.setItem(favKey,JSON.stringify(items));refresh();}catch(e){b.textContent='Unable to save';}};
 refresh();card.append(b);
 });
 var footer=document.querySelector('.footer__bottom-links');if(footer){var link=document.createElement('a');link.href='studio.html#catalogue';link.textContent='My design catalogue';footer.prepend(link);}
 var films=document.querySelectorAll('.project-film');
if(films.length&&window.HTMLDialogElement&&HTMLDialogElement.prototype.showModal){
 var dialog=document.createElement('dialog');dialog.className='sl-film-dialog';dialog.setAttribute('aria-label','Design film');var movie=document.createElement('video');movie.controls=true;movie.playsInline=true;movie.muted=true;var close=document.createElement('button');close.type='button';close.textContent='Close film';var fallback=document.createElement('p');fallback.style.color='white';dialog.append(movie,fallback,close);document.body.append(dialog);var origin=null;
 close.onclick=function(){dialog.close();};dialog.addEventListener('close',function(){movie.pause();movie.removeAttribute('src');movie.load();if(origin)origin.focus();});
 movie.addEventListener('error',function(){fallback.textContent='Video is currently unavailable. Close to return to the collection photographs.';});
 films.forEach(function(f){var v=f.querySelector('video'),copy=f.querySelector('.project-film__copy');if(!v||!copy||!v.dataset.src)return;var button=document.createElement('button');button.type='button';button.className='sl-film-open';button.textContent='Watch full-screen film ↗';copy.append(button);button.onclick=function(){origin=button;fallback.textContent='';movie.poster=v.poster;movie.src=v.dataset.src;dialog.showModal();movie.play().catch(function(){});};});
}
})();