(function(){'use strict';
var video=document.getElementById('heroFilm'),button=document.getElementById('filmToggle');
if(!video||!button)return;
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),failed=false;
function sync(){button.textContent=video.paused?'Play video':'Pause video';}
function fail(){failed=true;video.hidden=true;button.hidden=true;}
function play(){if(failed)return;video.hidden=false;if(!video.getAttribute('src'))video.src=video.dataset.src;video.play().then(function(){if(!failed){button.hidden=false;sync();}}).catch(function(){if(!failed){button.hidden=false;sync();}});}
video.addEventListener('error',fail);
video.addEventListener('play',sync);
video.addEventListener('pause',sync);
button.addEventListener('click',function(){if(video.paused)play();else video.pause();});
if(!reduced.matches)play();else{button.hidden=false;sync();}
if(reduced.addEventListener)reduced.addEventListener('change',function(e){if(e.matches)video.pause();});
})();