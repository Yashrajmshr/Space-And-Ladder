(function(){
'use strict';
var KEY='sl_design_comparisons_v1',NS='http://www.w3.org/2000/svg';
function safeRead(){try{var x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[];}catch(e){return [];}}
function save(x){try{localStorage.setItem(KEY,JSON.stringify(x));return true;}catch(e){return false;}}
function svgNode(svg,tag,attrs){var n=document.createElementNS(NS,tag);Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k]);});svg.append(n);return n;}
function button(text,fn){var b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;}
function labelText(p){return [p.categoryName,p.layoutName,p.sizeLabel,p.tierLabel,p.finishName].join(' · ');}
function printPlan(records){
 if(!records.length)return;
 var w=window.open('','_blank','width=900,height=760');if(!w){alert('Allow pop-ups to open the printable specification.');return;}
 var d=w.document;d.title='Space & Ladder | Project specification';
 var style=d.createElement('style');style.textContent='body{font:15px Arial,sans-serif;color:#242320;padding:35px;max-width:850px;margin:auto}h1{font:38px Georgia,serif}h2{font:24px Georgia,serif}section{border-top:1px solid #d8cbb8;padding:18px 0;break-inside:avoid}p{line-height:1.6}button{padding:12px;background:#242320;color:white;border:0}@media print{button{display:none}body{padding:0}}';d.head.append(style);
 function add(parent,tag,txt){var el=d.createElement(tag);el.textContent=txt;parent.append(el);return el;}
 add(d.body,'h1','Space & Ladder');add(d.body,'p','PROJECT SPECIFICATION / QUOTATION REQUEST');add(d.body,'p','This is a preliminary design specification, not a priced or binding quotation. Final measurements, material availability and pricing are confirmed by the team.');
 records.forEach(function(p){var s=d.createElement('section');d.body.append(s);add(s,'h2',p.categoryName);add(s,'p','Layout: '+p.layoutName);add(s,'p','Size: '+p.sizeLabel);add(s,'p','Tier: '+p.tierLabel+' | Finish: '+p.finishName);add(s,'p','Accessories: '+((p.addons||[]).join(', ')||'None selected'));});
 add(d.body,'p','Consultation: +91 95993 44577 · Spaceandladder@gmail.com');var b=add(d.body,'button','Print / Save as PDF');b.onclick=function(){w.print();};w.focus();
}
window.SpaceLadderExperience={mount:function(app,read,saved){
 var panel=app.querySelector('.config-workspace > div');if(!panel)return;var old=app.querySelector('.sl-room-preview');if(old)old.remove();
 var host=document.createElement('section');host.className='sl-room-preview';host.innerHTML='<h3>Visualize your room</h3><p class="sl-caption">Illustrative 3D concept and plan, not a measured drawing or photorealistic render.</p><div class="sl-preview-tabs"></div><svg role="img" aria-label="Interactive room concept" viewBox="0 0 420 300"></svg><label>Rotate perspective <input type="range" min="-180" max="180" value="30" aria-label="Rotate room perspective"></label><p class="sl-caption sl-preview-meta"></p><div class="sl-action-row"></div><div class="sl-compare"></div><p class="sl-caption" role="status"></p>';
 panel.insertBefore(host,panel.firstChild);
 var svg=host.querySelector('svg'),tabs=host.querySelector('.sl-preview-tabs'),range=host.querySelector('input'),meta=host.querySelector('.sl-preview-meta'),status=host.querySelector('[role=status]'),mode=app.dataset.previewMode==='plan'?'plan':'3d';range.value=app.dataset.previewAngle||'30';
 function draw(){
  var data=read(),p=data.record,custom=p.customDimensions,presetRatios={compact:1.33,standard:1.25,spacious:1.2,'2-door':.9,'3-door':1.25,'4-door':1.7,'compact-tv':.95,'living-tv':1.35,'feature-tv':1.7,powder:.7,'single-bath':1,'master-double':1.5},ratio=custom?Math.max(.65,Math.min(1.7,custom.lengthInches/custom.widthInches)):(presetRatios[data.size]||1.25),W=5*ratio,D=5,boxes=[],finish=data.hex||'#c7a27a';
  function box(x,y,z,w,d,h,color){boxes.push({x:x,y:y,z:z,w:w,d:d,h:h,c:color});}
  function cabinets(x,y,w,d,h){box(x,y,0,w,d,h,finish);box(x,y,h,w,d,.12,'#e8e0d3');}
  box(0,0,-.12,W,D,.12,'#d7c8b4');
  if(p.categoryId==='kitchen'){
   cabinets(.15,.15,W-.3,.8,1.05);for(var a=.3;a<W-1;a+=1.25)box(a,.15,1.65,1.05,.42,.85,finish);
   if(/l-shaped|u-shaped|peninsular/.test(data.layout))cabinets(.15,1,.8,D-1.2,1.05);
   if(data.layout==='u-shaped'||data.layout==='parallel')cabinets(W-.95,1,.8,D-1.2,1.05);
   if(data.layout==='island')cabinets(W*.3,D*.42,W*.4,1.15,1.05);
   if(data.layout==='peninsular')cabinets(.9,D-1.2,W*.52,.8,1.05);
  }else if(p.categoryId==='wardrobe'){
   var count=4;for(var k=0;k<count;k++)box(.2+k*(W-.4)/count,.15,0,(W-.4)/count-.04,.8,2.7,finish);
   if(data.layout==='walk-in')for(var q=0;q<3;q++)box(.15,1+q*1.1,0,.8,1.03,2.7,finish);
  }else if(p.categoryId==='tv-panel'){
   box(.25,.15,0,W-.5,.15,2.5,finish);box(W*.23,.32,1.18,W*.54,.12,.93,'#303133');cabinets(.3,.45,W-.6,.7,.55);
   if(data.layout==='full-wall'||data.layout==='display-panel')box(.22,.35,.75,.65,.55,1.9,finish);
  }else{
   var z=data.layout==='wall-hung'?.45:0;box(W*.19,.15,z,W*.62,1,.85,finish);box(W*.19,.15,z+.85,W*.62,1,.13,'#f5f1e8');box(W*.37,.42,z+.98,W*.26,.46,.16,'#fff');if(data.layout==='double-sink'){box(W*.24,.42,z+.98,W*.2,.46,.16,'#fff');box(W*.56,.42,z+.98,W*.2,.46,.16,'#fff');}box(W*.24,.12,1.65,W*.52,.1,.8,'#b9c3c0');
  }
  if(mode==='3d'){box(0,0,0,W,.08,.2,'#eee6d9');box(0,0,0,.08,D,.2,'#e7ded0');}
  svg.replaceChildren();
  if(mode==='plan'){
   var sc=Math.min(330/W,235/D),ox=(420-W*sc)/2,oy=(300-D*sc)/2;
   boxes.filter(function(b){return b.z<=1.15;}).forEach(function(b){svgNode(svg,'rect',{x:ox+b.x*sc,y:oy+b.y*sc,width:b.w*sc,height:b.d*sc,fill:b.c,stroke:'#786e61','stroke-width':1});});
   svgNode(svg,'rect',{x:ox,y:oy,width:W*sc,height:D*sc,fill:'none',stroke:'#242320','stroke-width':2});
  }else{
   var rad=Number(range.value)*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad),scale=Math.min(30,190/Math.max(W,D)),project=function(x,y,z){x-=W/2;y-=D/2;return [210+(x*co-y*si)*scale,165+(x*si+y*co)*scale*.5-z*scale];};
   var faces=[];
   boxes.forEach(function(b){var x=b.x,y=b.y,z=b.z,X=x+b.w,Y=y+b.d,Z=z+b.h;var pts=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]];[[[0,1,5,4],.86],[[1,2,6,5],.73],[[2,3,7,6],.82],[[3,0,4,7],.91],[[4,5,6,7],1]].forEach(function(f){var ps=f[0].map(function(i){return pts[i];});var depth=ps.reduce(function(t,v){return t+(v[0]-W/2)*si+(v[1]-D/2)*co+v[2]*.55;},0)/4;faces.push({ps:ps,depth:depth,c:b.c,shade:f[1]});});});
   faces.sort(function(a,b){return a.depth-b.depth;});faces.forEach(function(f){svgNode(svg,'polygon',{points:f.ps.map(function(p){return project.apply(null,p).join(',');}).join(' '),fill:f.c,stroke:'#8b7d6c','stroke-width':'.65'});if(f.shade<1)svgNode(svg,'polygon',{points:f.ps.map(function(p){return project.apply(null,p).join(',');}).join(' '),fill:'#32281d',opacity:1-f.shade});});
  }
  meta.textContent=p.layoutName+' · '+p.sizeLabel+' · '+p.finishName;range.disabled=mode==='plan';
 }
 var three=button('3D view',function(){mode='3d';select();}),plan=button('Floor plan',function(){mode='plan';select();});tabs.append(three,plan);
 function select(){app.dataset.previewMode=mode;three.setAttribute('aria-pressed',String(mode==='3d'));plan.setAttribute('aria-pressed',String(mode==='plan'));draw();}
 range.addEventListener('input',function(){app.dataset.previewAngle=range.value;draw();});app.querySelectorAll('[data-dimension]').forEach(function(el){el.addEventListener('input',draw);});select();
 var row=host.querySelector('.sl-action-row'),table=host.querySelector('.sl-compare');
 function renderCompare(){table.replaceChildren();var items=safeRead();if(!items.length)return;var t=document.createElement('table'),head=t.createTHead().insertRow(),cols=['Design'].concat(items.map(function(_,i){return 'Option '+(i+1);}));cols.forEach(function(x){var th=document.createElement('th');th.textContent=x;head.append(th);});var body=t.createTBody();[['Layout','layoutName'],['Size','sizeLabel'],['Tier','tierLabel'],['Finish','finishName'],['Add-ons','addons']].forEach(function(f){var tr=body.insertRow();tr.insertCell().textContent=f[0];items.forEach(function(p){tr.insertCell().textContent=Array.isArray(p[f[1]])?p[f[1]].join(', ')||'None':p[f[1]]||'—';});});table.append(t,button('Clear comparisons',function(){save([]);renderCompare();}));}
 row.append(button('Save comparison',function(){var data=read();if(!data.valid){status.textContent='Enter valid custom dimensions first.';return;}var items=safeRead();if(items.length>=3)items.shift();items.push(data.record);status.textContent=save(items)?'Design added to comparison. Up to three options are stored on this device.':'Unable to store design on this device.';renderCompare();}),button('Print / Save PDF',function(){var data=read();if(!data.valid){status.textContent='Enter valid custom dimensions first.';return;}printPlan([data.record]);}),button('Export saved rooms',function(){var items=saved();if(!items.length){status.textContent='Save at least one room to export the complete plan.';return;}printPlan(items);}));
 renderCompare();
}};
})();