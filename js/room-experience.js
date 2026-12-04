(function(){
'use strict';
var KEY='sl_design_comparisons_v1',NS='http://www.w3.org/2000/svg';
function safeRead(){try{var x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[];}catch(e){return [];}}
function save(x){try{localStorage.setItem(KEY,JSON.stringify(x));return true;}catch(e){return false;}}
function svgNode(svg,tag,attrs){var n=document.createElementNS(NS,tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k]);});svg.append(n);return n;}
function button(text,fn){var b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;}
function labelText(p){return [p.categoryName,p.layoutName,p.sizeLabel,p.tierLabel,p.finishName].join(' · ');}
function priceText(p){var e=p.estimate;return e&&Number.isFinite(e.low)&&Number.isFinite(e.high)?'₹'+e.low.toLocaleString('en-IN')+' – ₹'+e.high.toLocaleString('en-IN')+' ('+e.areaSqFt.toLocaleString('en-IN')+' sq. ft.)':'Not calculated';}
function printPlan(records){
 if(!records.length)return;
 var w=window.open('','_blank','width=900,height=760');if(!w){alert('Allow pop-ups to open the printable specification.');return;}
 var d=w.document;d.title='Space & Ladder | Project specification';
 var style=d.createElement('style');style.textContent='body{font:15px Arial,sans-serif;color:#242320;padding:35px;max-width:850px;margin:auto}h1{font:38px Georgia,serif}h2{font:24px Georgia,serif}section{border-top:1px solid #d8cbb8;padding:18px 0;break-inside:avoid}p{line-height:1.6}button{padding:12px;background:#242320;color:white;border:0}@media print{button{display:none}body{padding:0}}';d.head.append(style);
 function add(parent,tag,txt){var el=d.createElement(tag);el.textContent=txt;parent.append(el);return el;}
 add(d.body,'h1','Space & Ladder');add(d.body,'p','ROOM PLAN / REQUEST FOR A QUOTE');add(d.body,'p','This is a preliminary design specification, not a priced or binding quotation. Final measurements, material availability and pricing are confirmed by the team.');
 records.forEach(function(p){var s=d.createElement('section');d.body.append(s);add(s,'h2',p.categoryName);add(s,'p','Layout: '+p.layoutName);add(s,'p','Size: '+p.sizeLabel);add(s,'p','Tier: '+p.tierLabel+' | Finish: '+p.finishName);if(p.estimate)add(s,'p','Budget estimate: '+priceText(p)+' — planning only; final quote subject to measurement and specifications.');else add(s,'p','Accessories: '+((p.addons||[]).join(', ')||'None selected'));if(p.previewDetails){var v=p.previewDetails;add(s,'p','Illustrative preview: '+v.moduleWidth+' in module, '+v.depth+' in depth, '+v.height+' in height; '+v.lighting+' lighting, '+v.handle+' handles, '+v.texture+' surface. Not manufacturing dimensions.');}});
 add(d.body,'p','Consultation: +91 95993 44577 · Spaceandladder@gmail.com');var b=add(d.body,'button','Print / Save as PDF');b.onclick=function(){w.print();};w.focus();
}
function mountActions(host,read,saved,status){
 var row=host.querySelector('.sl-action-row'),table=host.querySelector('.sl-compare');
 function renderCompare(){table.replaceChildren();var items=safeRead();if(!items.length)return;var t=document.createElement('table'),head=t.createTHead().insertRow(),cols=['Design'].concat(items.map(function(_,i){return 'Option '+(i+1);}));cols.forEach(function(x){var th=document.createElement('th');th.textContent=x;head.append(th);});var body=t.createTBody();[['Layout','layoutName'],['Size','sizeLabel'],['Tier','tierLabel'],['Finish','finishName'],['Budget estimate','estimate']].forEach(function(f){var tr=body.insertRow();tr.insertCell().textContent=f[0];items.forEach(function(p){tr.insertCell().textContent=f[1]==='estimate'?priceText(p):Array.isArray(p[f[1]])?p[f[1]].join(', ')||'None':p[f[1]]||'—';});});table.append(t,button('Clear comparisons',function(){save([]);renderCompare();}));}
 row.append(button('Save for comparison',function(){var data=read();if(!data.valid){status.textContent='Enter valid custom dimensions first.';return;}var items=safeRead();if(items.length>=3)items.shift();items.push(data.record);status.textContent=save(items)?'Design added to comparison. Up to three options are stored on this device.':'Unable to store design on this device.';renderCompare();}),button('Print / Save PDF',function(){var data=read();if(!data.valid){status.textContent='Enter valid custom dimensions first.';return;}printPlan([data.record]);}),button('Download saved room plans',function(){var items=saved();if(!items.length){status.textContent='Save at least one room to export the complete plan.';return;}printPlan(items);}));
 renderCompare();
}
window.SpaceLadderExperience={mount:function(app,read,saved,options){
 var panel=app.querySelector('.config-workspace > div');if(!panel)return;var old=app.querySelector('.sl-room-preview');if(old)old.remove();
 if(options&&options.hidePreview){
  delete app.dataset.previewDetails;delete app.dataset.previewMode;delete app.dataset.previewAngle;
  var simple=document.createElement('section');simple.className='sl-room-preview sl-room-actions';
  simple.innerHTML='<h3>Compare or download your design</h3><div class="sl-action-row"></div><div class="sl-compare"></div><p class="sl-caption" role="status"></p>';
  panel.appendChild(simple);
  mountActions(simple,read,saved,simple.querySelector('[role=status]'));return;
 }

 var host=document.createElement('section');host.className='sl-room-preview';host.innerHTML='<h3>See your room in 3D</h3><p class="sl-caption">Sample 3D view and floor plan. Actual sizes and finishes must be confirmed.</p><div class="sl-preview-tabs"></div><svg role="img" aria-label="Interactive room concept" viewBox="0 0 420 300"></svg><label>Rotate room view <input type="range" min="-180" max="180" value="30" aria-label="Rotate room perspective"></label><p class="sl-caption sl-preview-meta"></p><div class="sl-action-row"></div><div class="sl-compare"></div><p class="sl-caption" role="status"></p>';
 panel.insertBefore(host,panel.firstChild);
 var controls=document.createElement('div');controls.className='sl-detail-controls';
 controls.innerHTML='<label>Cabinet width (inches)<input type="range" data-detail="moduleWidth" min="12" max="36" value="24"><output></output></label><label>Cabinet depth (inches)<input type="range" data-detail="depth" min="12" max="30" value="24"><output></output></label><label>Cabinet height (inches)<input type="range" data-detail="height" min="24" max="96" value="36"><output></output></label><label>Lighting<select data-detail="lighting"><option value="day">Daylight</option><option value="warm">Warm ambient</option><option value="cool">Cool task light</option></select></label><label>Handles<select data-detail="handle"><option value="bar">Champagne bar</option><option value="black">Black bar</option><option value="none">Handleless</option></select></label><label>Surface texture<select data-detail="texture"><option value="auto">Selected finish</option><option value="grain">Timber grain</option><option value="matte">Matte</option><option value="stone">Stone effect</option></select></label><label>Cabinet doors<select data-detail="door"><option value="closed">Closed</option><option value="open">Open</option></select></label>';
 host.insertBefore(controls,host.querySelector('.sl-preview-meta'));
 var defaults={moduleWidth:'24',depth:'24',height:'36',lighting:'day',handle:'bar',texture:'auto',door:'closed'};
 var detail={};try{detail=JSON.parse(app.dataset.previewDetails||'{}')||{};}catch(e){}
 Object.keys(defaults).forEach(function(k){if(detail[k]==null)detail[k]=defaults[k];});
 controls.querySelectorAll('[data-detail]').forEach(function(el){var k=el.dataset.detail;el.value=detail[k];var out=el.parentNode.querySelector('output');if(out)out.textContent=el.value+' in';el.addEventListener('input',function(){detail[k]=el.value;if(out)out.textContent=el.value+' in';app.dataset.previewDetails=JSON.stringify(detail);draw();});});
 app.dataset.previewDetails=JSON.stringify(detail);
 var svg=host.querySelector('svg'),tabs=host.querySelector('.sl-preview-tabs'),range=host.querySelector('input'),meta=host.querySelector('.sl-preview-meta'),status=host.querySelector('[role=status]'),mode=app.dataset.previewMode==='plan'?'plan':'3d';range.value=app.dataset.previewAngle||'30';
 function draw(){
  var data=read(),p=data.record,custom=p.customDimensions,presetRatios={compact:1.33,standard:1.25,spacious:1.2,'2-door':.9,'3-door':1.25,'4-door':1.7,'compact-tv':.95,'living-tv':1.35,'feature-tv':1.7,powder:.7,'single-bath':1,'master-double':1.5},ratio=custom?Math.max(.65,Math.min(1.7,custom.lengthInches/custom.widthInches)):(presetRatios[data.size]||1.25),W=5*ratio,D=5,boxes=[],finish=data.hex||'#c7a27a';
  function box(x,y,z,w,d,h,color,angle){boxes.push({x:x,y:y,z:z,w:w,d:d,h:h,c:color,angle:angle||0});}
  var depth=.8*Number(detail.depth)/24,ht=1.05*Number(detail.height)/36,mod=Math.max(.45,Number(detail.moduleWidth)/24*1.12),handleColor=detail.handle==='black'?'#302d29':'#b49a72';
 function fronts(x,y,z,w,d,h){var count=Math.max(1,Math.round(w/mod)),unit=w/count;for(var i=0;i<count;i++){var xx=x+i*unit+.025,yy=y+d;var angle=detail.door==='open'?Math.PI/3:0;box(xx,yy,z+.04,unit-.05,.055,h-.08,finish,angle);if(detail.handle!=='none'&&detail.door==='closed')box(xx+unit*.25,yy+.055,z+h*.7,unit*.46,.045,.04,handleColor);}}
 function cabinets(x,y,w,d,h){box(x,y,0,w,d,h,finish);box(x,y,h,w,d,.12,'#e8e0d3');fronts(x,y,0,w,d,h);}
 
  box(0,0,-.12,W,D,.12,'#d7c8b4');
  if(p.categoryId==='kitchen'){
   cabinets(.15,.15,W-.3,depth,Math.min(ht,2.7));for(var a=.3;a+mod<W-.1;a+=mod+.12){box(a,.15,Math.min(ht+0.55,2.8),mod,.42,.65,finish);fronts(a,.15,Math.min(ht+0.55,2.8),mod,.42,.65);};
   if(/l-shaped|u-shaped|peninsular/.test(data.layout))cabinets(.15,1,.8,D-1.2,1.05);
   if(data.layout==='u-shaped'||data.layout==='parallel')cabinets(W-.95,1,.8,D-1.2,1.05);
   if(data.layout==='island')cabinets(W*.3,D*.42,W*.4,1.15,1.05);
   if(data.layout==='peninsular')cabinets(.9,D-1.2,W*.52,.8,1.05);
  }else if(p.categoryId==='wardrobe'){
   var count=Math.max(2,Math.round((W-.4)/mod)),wh=Math.min(3.2,Math.max(1.4,Number(detail.height)/36*1.8));for(var k=0;k<count;k++){var xx=.2+k*(W-.4)/count,ww=(W-.4)/count-.04;box(xx,.15,0,ww,depth,wh,finish);fronts(xx,.15,0,ww,depth,wh);}
   if(data.layout==='walk-in')for(var q=0;q<3;q++)box(.15,1+q*1.1,0,.8,1.03,2.7,finish);
  }else if(p.categoryId==='tv-panel'){
   box(.25,.15,0,W-.5,.15,2.5,finish);box(W*.23,.32,1.18,W*.54,.12,.93,'#303133');cabinets(.3,.45,W-.6,Math.min(depth,1),Math.min(ht,.95));
   if(data.layout==='full-wall'||data.layout==='display-panel')box(.22,.35,.75,.65,.55,1.9,finish);
  }else{
   var z=data.layout==='wall-hung'?.45:0;box(W*.19,.15,z,W*.62,1,.85,finish);fronts(W*.19,.15,z,W*.62,1,.85);box(W*.19,.15,z+.85,W*.62,1,.13,'#f5f1e8');box(W*.37,.42,z+.98,W*.26,.46,.16,'#fff');if(data.layout==='double-sink'){box(W*.24,.42,z+.98,W*.2,.46,.16,'#fff');box(W*.56,.42,z+.98,W*.2,.46,.16,'#fff');}box(W*.24,.12,1.65,W*.52,.1,.8,'#b9c3c0');
  }
  if(mode==='3d'){box(0,0,0,W,.08,.2,'#eee6d9');box(0,0,0,.08,D,.2,'#e7ded0');}
  svg.replaceChildren();svg.style.background=detail.lighting==='warm'?'#e5cda7':detail.lighting==='cool'?'#e1e9ea':'#ede5d8';
 var defs=svgNode(svg,'defs',{});var pattern=svgNode(defs,'pattern',{id:'slFinishPattern',width:12,height:12,patternUnits:'userSpaceOnUse'});svgNode(pattern,'rect',{width:12,height:12,fill:finish});if(detail.texture==='grain'||(detail.texture==='auto'&&/oak|walnut/i.test(p.finishName))){svgNode(pattern,'path',{d:'M2 0 Q5 6 2 12 M8 0 Q11 6 8 12',stroke:'#6f503b','stroke-opacity':'.27',fill:'none'});}else if(detail.texture==='stone'){svgNode(pattern,'path',{d:'M0 12 L12 0 M-4 4 L4 -4 M8 16 L16 8',stroke:'#aca294','stroke-opacity':'.42',fill:'none'});}
  if(mode==='plan'){
   var sc=Math.min(330/W,235/D),ox=(420-W*sc)/2,oy=(300-D*sc)/2;
   boxes.filter(function(b){return b.z<=1.15;}).forEach(function(b){svgNode(svg,'rect',{x:ox+b.x*sc,y:oy+b.y*sc,width:b.w*sc,height:b.d*sc,fill:b.c,stroke:'#786e61','stroke-width':1});});
   svgNode(svg,'rect',{x:ox,y:oy,width:W*sc,height:D*sc,fill:'none',stroke:'#242320','stroke-width':2});
  }else{
   var rad=Number(range.value)*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad),scale=Math.min(30,190/Math.max(W,D)),project=function(x,y,z){x-=W/2;y-=D/2;return [210+(x*co-y*si)*scale,165+(x*si+y*co)*scale*.5-z*scale];};
   var faces=[];
   boxes.forEach(function(b){var x=b.x,y=b.y,z=b.z,X=x+b.w,Y=y+b.d,Z=z+b.h;var pts=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]];if(b.angle){var cs=Math.cos(b.angle),sn=Math.sin(b.angle);pts=pts.map(function(pt){var dx=pt[0]-x,dy=pt[1]-y;return [x+dx*cs-dy*sn,y+dx*sn+dy*cs,pt[2]];});}[[[0,1,5,4],.86],[[1,2,6,5],.73],[[2,3,7,6],.82],[[3,0,4,7],.91],[[4,5,6,7],1]].forEach(function(f){var ps=f[0].map(function(i){return pts[i];});var depth=ps.reduce(function(t,v){return t+(v[0]-W/2)*si+(v[1]-D/2)*co+v[2]*.55;},0)/4;faces.push({ps:ps,depth:depth,c:b.c,shade:f[1]});});});
   faces.sort(function(a,b){return a.depth-b.depth;});faces.forEach(function(f){svgNode(svg,'polygon',{points:f.ps.map(function(p){return project.apply(null,p).join(',');}).join(' '),fill:f.c===finish?'url(#slFinishPattern)':f.c,stroke:'#8b7d6c','stroke-width':'.65'});if(f.shade<1)svgNode(svg,'polygon',{points:f.ps.map(function(p){return project.apply(null,p).join(',');}).join(' '),fill:'#32281d',opacity:1-f.shade});});
  }
  meta.textContent=p.layoutName+' · '+p.sizeLabel+' · '+p.finishName;range.disabled=mode==='plan';
 }
 var three=button('3D view',function(){mode='3d';select();}),plan=button('Floor plan',function(){mode='plan';select();});tabs.append(three,plan);
 function select(){app.dataset.previewMode=mode;three.setAttribute('aria-pressed',String(mode==='3d'));plan.setAttribute('aria-pressed',String(mode==='plan'));draw();}
 range.addEventListener('input',function(){app.dataset.previewAngle=range.value;draw();});app.querySelectorAll('[data-dimension]').forEach(function(el){el.addEventListener('input',draw);});select();
 mountActions(host,read,saved,status);
}};
})();