(function(){
'use strict';
var track=document.querySelector('.home-film-track'),video=document.getElementById('heroFilm'),button=document.getElementById('filmToggle'),hint=document.querySelector('.home-film-hint');
if(!track||!video||!button)return;
var motion=window.matchMedia('(prefers-reduced-motion: reduce)'),ready=false,failed=false,paused=false,loading=false,queued=false;
function fail(){failed=true;ready=false;track.classList.remove('is-scrubbing','has-frame');button.hidden=true;if(hint)hint.hidden=true;}
function load(){if(loading||failed||motion.matches)return;loading=true;video.preload='auto';video.src=video.dataset.src;video.load();}
function preference(){var enabled=ready&&!failed&&!motion.matches;track.classList.toggle('is-scrubbing',enabled);button.hidden=!enabled;if(hint)hint.hidden=!enabled;if(!motion.matches)load();request();}
function request(){if(!queued){queued=true;window.requestAnimationFrame(render);}}
function render(){queued=false;if(!ready||failed||paused||motion.matches)return;
var rect=track.getBoundingClientRect(),stage=track.firstElementChild.getBoundingClientRect();
var progress=Math.max(0,Math.min(1,-rect.top/Math.max(1,rect.height-stage.height)));
track.style.setProperty('--film-progress',String(progress));
var target=progress*Math.max(0,video.duration-.04);
if(video.seeking||video.readyState<1)return;
if(Math.abs(video.currentTime-target)>.025){try{video.currentTime=target;}catch(e){fail();}}
}
video.addEventListener('loadedmetadata',function(){if(!Number.isFinite(video.duration)||video.duration<=0){fail();return;}ready=true;preference();});
video.addEventListener('loadeddata',function(){if(!failed)track.classList.add('has-frame');request();});
video.addEventListener('seeked',function(){if(!failed)track.classList.add('has-frame');request();});
video.addEventListener('play',function(){video.pause();});
video.addEventListener('error',fail);
button.addEventListener('click',function(){paused=!paused;button.textContent=paused?'Resume motion':'Pause motion';button.setAttribute('aria-pressed',String(paused));request();});
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request,{passive:true});
if(motion.addEventListener)motion.addEventListener('change',preference);else if(motion.addListener)motion.addListener(preference);
preference();
})();