(function(){
'use strict';
var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
var stages=Array.from(document.querySelectorAll('.story-track'));
var scenes=stages.map(function(track){
 var video=track.querySelector('video'),button=track.querySelector('.scrub-control'),hint=track.querySelector('.scrub-hint');
 if(!video||!button)return null;
 var scene={track:track,video:video,button:button,hint:hint,ready:false,failed:false,paused:false,visible:false,desired:0,loaded:false};
 function fail(){scene.failed=true;scene.ready=false;track.classList.remove('is-scrubbing','has-frame');button.hidden=true;if(hint)hint.hidden=true;}
 function metadata(){if(!Number.isFinite(video.duration)||video.duration<=0){fail();return;}scene.ready=true;if(!motion.matches&&!scene.paused){track.classList.add('is-scrubbing');button.hidden=false;if(hint)hint.hidden=false;}request();}
 video.addEventListener('loadedmetadata',metadata);
 video.addEventListener('loadeddata',function(){if(!scene.failed)track.classList.add('has-frame');request();});
 video.addEventListener('seeked',function(){if(!scene.failed)track.classList.add('has-frame');request();});
 video.addEventListener('error',fail);
 video.addEventListener('play',function(){video.pause();});
 button.addEventListener('click',function(){scene.paused=!scene.paused;button.textContent=scene.paused?'Resume scroll motion':'Pause scroll motion';button.setAttribute('aria-pressed',String(scene.paused));request();});
 function load(){if(scene.loaded||scene.failed||motion.matches)return;scene.loaded=true;video.preload='auto';video.src=video.dataset.src;video.load();}
 scene.load=load;
 return scene;
}).filter(Boolean);
if(!scenes.length)return;
var queued=false;
function clamp(v){return Math.max(0,Math.min(1,v));}
function request(){if(!queued){queued=true;window.requestAnimationFrame(render);}}
function render(){
 queued=false;if(motion.matches)return;
 scenes.forEach(function(s){
 var rect=s.track.getBoundingClientRect(),height=s.track.firstElementChild.getBoundingClientRect().height||window.innerHeight;
 if(rect.top<window.innerHeight*2&&rect.bottom>-window.innerHeight)s.load();
 if(!s.ready||s.failed||s.paused)return;
 var progress=clamp(-rect.top/Math.max(1,rect.height-height));
 s.track.style.setProperty('--scrub-progress',String(progress));
 s.desired=progress*Math.max(0,s.video.duration-.04);
 if(s.video.seeking||s.video.readyState<1)return;
 if(Math.abs(s.video.currentTime-s.desired)>.025){try{s.video.currentTime=s.desired;}catch(e){}}
 });
}
function preference(){scenes.forEach(function(s){s.track.classList.toggle('is-scrubbing',!motion.matches&&s.ready&&!s.failed);s.button.hidden=motion.matches||!s.ready||s.failed;if(s.hint)s.hint.hidden=motion.matches||!s.ready||s.failed;if(motion.matches)s.video.pause();});request();}
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request,{passive:true});
if(motion.addEventListener)motion.addEventListener('change',preference);else if(motion.addListener)motion.addListener(preference);
preference();
})();