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
 trigger.addEventListener('click',function(){open(menu.hidden);});document.addEventListener('click',function(e){if(!nav.contains(e.target))open(false);});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){open(false);trigger.focus();}});window.addEventListener('resize',function(){if(innerWidth<=1190)open(false);});
}
if(actions){
 var theme=document.createElement('button');theme.className='sl-theme';theme.type='button';theme.setAttribute('aria-label','Switch color theme');actions.prepend(theme);
 function setTheme(dark){document.documentElement.dataset.slTheme=dark?'dark':'light';theme.textContent=dark?'Light':'Dark';theme.setAttribute('aria-pressed',String(dark));try{localStorage.setItem('sl_theme',dark?'dark':'light');}catch(e){}}
 var dark=false;try{dark=localStorage.getItem('sl_theme')==='dark';}catch(e){}setTheme(dark);theme.addEventListener('click',function(){setTheme(document.documentElement.dataset.slTheme!=='dark');});
}
if(document.querySelector('.footer')){
 var wa=document.createElement('a');wa.className='sl-whatsapp';wa.href='https://wa.me/919599344577?text='+encodeURIComponent('Hello Space & Ladder, I would like to discuss an interior project.');wa.target='_blank';wa.rel='noopener noreferrer';wa.textContent='WhatsApp consultation ↗';document.body.append(wa);
}
document.querySelectorAll('.sl-before').forEach(function(el){var range=el.querySelector('input'),rect=el.querySelector('.sl-after-clip');if(!range||!rect)return;function change(){rect.setAttribute('width',String(Number(range.value)*6));}range.addEventListener('input',change);change();});
var films=document.querySelectorAll('.project-film');
if(films.length&&window.HTMLDialogElement&&HTMLDialogElement.prototype.showModal){
 var dialog=document.createElement('dialog');dialog.className='sl-film-dialog';dialog.setAttribute('aria-label','Design film');var movie=document.createElement('video');movie.controls=true;movie.playsInline=true;movie.muted=true;var close=document.createElement('button');close.type='button';close.textContent='Close film';var fallback=document.createElement('p');fallback.style.color='white';dialog.append(movie,fallback,close);document.body.append(dialog);var origin=null;
 close.onclick=function(){dialog.close();};dialog.addEventListener('close',function(){movie.pause();movie.removeAttribute('src');movie.load();if(origin)origin.focus();});
 movie.addEventListener('error',function(){fallback.textContent='Video is currently unavailable. Close to return to the collection photographs.';});
 films.forEach(function(f){var v=f.querySelector('video'),copy=f.querySelector('.project-film__copy');if(!v||!copy||!v.dataset.src)return;var button=document.createElement('button');button.type='button';button.className='sl-film-open';button.textContent='Watch full-screen film ↗';copy.append(button);button.onclick=function(){origin=button;fallback.textContent='';movie.poster=v.poster;movie.src=v.dataset.src;dialog.showModal();movie.play().catch(function(){});};});
}
})();