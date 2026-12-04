/* Bubble Mind Stage 6: interactive depth-projected thought space.
   A spatial mental canvas, not a space/galaxy scene. No external graphics libraries. */
(()=>{'use strict';
let mounted=null;
const E=(tag,cls,label)=>{
 const e=document.createElement(tag);if(cls)e.className=cls;if(label!==undefined)e.textContent=label;return e;
};
const button=(text,cls,action)=>{
 const b=E('button',cls,text);b.type='button';b.addEventListener('click',action);return b;
};
const bound=(n,min,max)=>Math.max(min,Math.min(max,n));
const hash=text=>{let n=2166136261;for(const c of String(text)){n=Math.imul(n^c.charCodeAt(0),16777619)}return n>>>0};
function coordinates(count,index,home){
 if(count===1)return {x:0,y:0,z:45};
 const angle=index*Math.PI*(3-Math.sqrt(5))-.46;
 const vertical=1-2*(index+.5)/count;
 const horizontal=Math.sqrt(Math.max(0,1-vertical*vertical));
 const r=bound((home?260:285)+count*1.75,230,490);
 return {x:r*horizontal*Math.cos(angle),y:r*vertical*.85,z:r*horizontal*Math.sin(angle)};
}
function mount(opts){
 dispose();
 const host=opts.host;
 if(!host)return;
 const context=opts.parent?'inside':'home';
 const shell=E('section','mind3d-shell');
 shell.setAttribute('aria-label','Interactive three-dimensional Bubble Mind');
 const upper=E('div','mind3d-upper');
 const kicker=E('div','mind3d-kicker',opts.parent?'Inside this thought':'Inside your mind');
 const subtitle=E('p','mind3d-subtitle',opts.parent?'Explore its related ideas and private detail bubbles.':'Move around your ideas. Follow whichever thought interests you.');
 const counter=E('span','mind3d-count',opts.ideas.length+' '+(opts.ideas.length===1?'thought':'thoughts'));
 const left=E('div','mind3d-heading');left.append(kicker,subtitle);
 upper.append(left,counter);
 const stage=E('div','mind3d-view');
 stage.tabIndex=0;stage.setAttribute('role','group');
 stage.setAttribute('aria-label','3D mind map. Drag to rotate, pinch or scroll to zoom. Tap a bubble to open it.');
 const ambience=E('div','mind3d-ambience');
 const glow=E('div','mind3d-glow');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.classList.add('mind3d-connections');
 svg.setAttribute('aria-hidden','true');
 const layer=E('div','mind3d-node-layer');
 const empty=E('div','mind3d-empty','A thought begins with one idea. Create your first bubble to see it take shape.');
 empty.hidden=true;stage.append(ambience,glow,svg,layer,empty);
 const help=E('div','mind3d-help','Drag to turn your perspective · Pinch or scroll to move closer · Tap an idea to enter');
 const tools=E('div','mind3d-actions');
 const add=button(opts.parent?'＋ Child idea':'＋ New thought','mind3d-action mind3d-primary',()=>opts.onAdd(opts.parent?.id||null));
 tools.append(add);
 if(opts.parent){
  tools.append(button('ⓘ Detail sub-node','mind3d-action',()=>opts.onAddDetail(opts.parent.id)));
  tools.append(button('✎ Notes','mind3d-action',()=>opts.onNotes(opts.parent.id)));
  tools.append(button('✎ Edit idea','mind3d-action',()=>opts.onEdit(opts.parent.id)));
  tools.append(button('← Back','mind3d-action',opts.onBack));
 }
 const turn=button(opts.motion?'Pause movement':'Resume movement','mind3d-action',()=>opts.onToggleMotion());
 const reset=button('Reset view','mind3d-action',()=>{view.yaw=-.26;view.pitch=.12;view.zoom=1;draw(performance.now())});
 tools.append(turn,reset);
 shell.append(upper,stage,help,tools);
 host.append(shell);

 const all=[];
 const ideas=opts.ideas.slice(0,180);
 const ids=new Map();
 const addSphere=(record,kind,point)=>{
  const row=E('div','mind3d-bubble mind3d-'+kind);
  row.style.setProperty('--tone',record.color||'#9bb5ff');
  const name=E('span','mind3d-bubble-title',record.title);
  row.append(name);
  const diameter=kind==='parent'?148:kind==='detail'?65:kind==='idea'?108:100;
  row.style.setProperty('--diameter',diameter+'px');
  row.setAttribute('aria-label',kind==='detail'?'Open detail: '+record.title:'Open idea: '+record.title);
  row.title=kind==='detail'?'Read '+record.title:kind==='parent'?'Edit '+record.title:'Enter '+record.title;
  const b=button('','mind3d-bubble-button',()=>{
   if(kind==='detail')opts.onOpenDetail(record.id);
   else if(kind==='parent')opts.onEdit(record.id);
   else opts.onOpen(record.id);
  });
  b.setAttribute('aria-label',row.getAttribute('aria-label'));
  b.append(name);row.replaceChildren(b);
  const seed=hash(record.id),obj={id:record.id,kind,element:row,point,diameter,seed,depth:0,world:null};
  layer.append(row);all.push(obj);ids.set(record.id,obj);return obj;
 };
 if(opts.parent)addSphere({...opts.parent,color:opts.parent.color||'#c5b0ff'},'parent',{x:0,y:0,z:0});
 ideas.forEach((n,i)=>{
  const p=coordinates(ideas.length,i,!opts.parent);
  addSphere(n,'idea',p);
 });
 // These information bubbles belong exclusively to the opened central parent.
 // They are intentionally absent on Home and other nodes' pages.
 if(opts.parent){
  const details=opts.details.slice(0,80);
  details.forEach((n,i)=>{
   const ring=Math.floor(i/9),onRing=Math.min(9,details.length-ring*9);
   const angle=(i%9)/Math.max(1,onRing)*Math.PI*2-Math.PI/2;
   const radius=120+ring*75;
   addSphere({...n,color:i%2?'#c9b4f6':'#8dcfcb'},'detail',{
    x:radius*Math.cos(angle),y:radius*Math.sin(angle)*.8,z:38+ring*18
   });
  });
 }
 if(!ideas.length&&!opts.parent)empty.hidden=false;
 if(opts.ideas.length>ideas.length){
  const info=E('p','mind3d-overflow','Displaying '+ideas.length+' of '+opts.ideas.length+' ideas for smooth 3D movement. Use the 2D view or search to access every idea.');
  shell.insertBefore(info,help);
 }
 const paths=[];
 const connect=(aId,bId,extra=false,color)=>{
  const a=ids.get(aId),b=ids.get(bId);
  if(!a||!b||a===b)return;
  const line=document.createElementNS('http://www.w3.org/2000/svg','line');
  line.setAttribute('stroke',color||(extra?'#bba9d8':'#97b6d2'));
  line.setAttribute('stroke-width',extra?'1.3':'1.6');
  line.setAttribute('stroke-opacity',extra?'.36':'.29');
  if(extra)line.setAttribute('stroke-dasharray','5 6');
  line.classList.add('mind3d-connection');
  svg.append(line);paths.push({a,b,line});
 };
 if(opts.parent){
  for(const idea of ideas)connect(opts.parent.id,idea.id);
  for(const sub of opts.details.slice(0,80))connect(opts.parent.id,sub.id,false,'#b3d6d4');
 }
 for(const link of opts.links||[])connect(link.from,link.to,true,link.color);
 let width=0,height=0,raf=0,dead=false;
 const view={yaw:-.26,pitch:.12,zoom:1,pointers:new Map(),start:undefined};
 const updateSize=()=>{
  const r=stage.getBoundingClientRect();width=Math.max(200,r.width);height=Math.max(260,r.height);
  svg.setAttribute('viewBox','0 0 '+width+' '+height);
  draw(performance.now());
 };
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(updateSize):null;
 if(observer)observer.observe(stage);
 else window.addEventListener('resize',updateSize);
 const onVisibility=()=>{if(!document.hidden){draw(performance.now());if(opts.motion)schedule()}};
 document.addEventListener('visibilitychange',onVisibility);
 const project=(point,t,seed,kind)=>{
  let {x,y,z}=point;
  if(opts.motion&&!document.hidden){
   const phase=(seed%1080)/172;
   const amount=kind==='detail'?7:kind==='parent'?3:12;
   x+=Math.sin(t*.00028+phase)*amount;
   y+=Math.cos(t*.00023+phase*.8)*amount*.82;
   z+=Math.sin(t*.00031+phase*1.3)*amount*.7;
  }
  const cy=Math.cos(view.yaw),sy=Math.sin(view.yaw);
  const px=x*cy+z*sy,pz=-x*sy+z*cy;
  const cp=Math.cos(view.pitch),sp=Math.sin(view.pitch);
  const py=y*cp-pz*sp,pzz=y*sp+pz*cp;
  const lens=Math.min(1,Math.max(.52,Math.min(width/760,height/650)));
  const camera=830;
  const perspective=bound(760/(camera-pzz),.48,2.2);
  const factor=lens*perspective*view.zoom;
  return {x:width/2+px*factor,y:height/2+py*factor,
   scale:bound((.81+perspective*.2)*lens*view.zoom,.43,2),z:pzz};
 };
 function draw(now=0){
  if(dead||!width||!height)return;
  for(const item of all){
   const p=project(item.point,now,item.seed,item.kind);item.world=p;
   item.element.style.transform='translate3d('+
    (p.x-item.diameter/2).toFixed(2)+'px,'+
    (p.y-item.diameter/2).toFixed(2)+'px,0) scale('+p.scale.toFixed(3)+')';
   item.element.style.zIndex=String(Math.round(1000+p.z));
   item.element.style.opacity=String(bound(.55+(p.z+400)/1100,.58,1));
  }
  for(const path of paths){
   const a=path.a.world,b=path.b.world;
   if(!a||!b)continue;
   path.line.setAttribute('x1',a.x);path.line.setAttribute('y1',a.y);
   path.line.setAttribute('x2',b.x);path.line.setAttribute('y2',b.y);
  }
 }
 function loop(t){
  raf=0;if(dead||document.hidden)return;
  draw(t);
  if(opts.motion)raf=requestAnimationFrame(loop);
 }
 function schedule(){if(dead)return;if(!raf)raf=requestAnimationFrame(loop)}
 const pointers=view.pointers;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{stage.setPointerCapture(e.pointerId)}catch(_){}
  if(pointers.size===1){view.start={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch}}
  if(pointers.size===2){
   const [a,b]=[...pointers.values()];
   view.start={distance:Math.max(5,gap(a,b)),zoom:view.zoom};
  }
 });
 stage.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>=2){
   const [a,b]=[...pointers.values()];
   if(!('distance' in (view.start||{})))view.start={distance:Math.max(5,gap(a,b)),zoom:view.zoom};
   view.zoom=bound(view.start.zoom*gap(a,b)/view.start.distance,.48,2.3);draw(performance.now());
  }else if(view.start){
   const dx=e.clientX-view.start.x,dy=e.clientY-view.start.y;
   view.yaw=view.start.yaw+dx*.0062;
   view.pitch=bound(view.start.pitch+dy*.0055,-1.25,1.25);
   draw(performance.now());
  }
 });
 const endPointer=e=>{
  if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);
  if(pointers.size===1){const point=[...pointers.values()][0];view.start={x:point.x,y:point.y,yaw:view.yaw,pitch:view.pitch}}
  else if(pointers.size===0)view.start=null;
  draw(performance.now());
 };
 stage.addEventListener('pointerup',endPointer);
 stage.addEventListener('pointercancel',endPointer);
 stage.addEventListener('lostpointercapture',endPointer);
 stage.addEventListener('wheel',e=>{
  if(e.target.closest('button'))return;
  e.preventDefault();view.zoom=bound(view.zoom*Math.exp(-e.deltaY*.0013),.48,2.3);
  draw(performance.now());
 },{passive:false});
 stage.addEventListener('keydown',e=>{
  let handled=true;
  if(e.key==='ArrowLeft')view.yaw-=.12;
  else if(e.key==='ArrowRight')view.yaw+=.12;
  else if(e.key==='ArrowUp')view.pitch=bound(view.pitch-.11,-1.25,1.25);
  else if(e.key==='ArrowDown')view.pitch=bound(view.pitch+.11,-1.25,1.25);
  else if(e.key==='+'||e.key==='=')view.zoom=bound(view.zoom*1.12,.48,2.3);
  else if(e.key==='-')view.zoom=bound(view.zoom/1.12,.48,2.3);
  else handled=false;
  if(handled){e.preventDefault();draw(performance.now())}
 });
 // The renderer never alters notes, bubbles, or storage. The host owns all data changes.
 mounted={dispose:()=>{dead=true;if(raf)cancelAnimationFrame(raf);observer?.disconnect();if(!observer)window.removeEventListener('resize',updateSize);document.removeEventListener('visibilitychange',onVisibility);}};
 updateSize();if(opts.motion&&!document.hidden)schedule();
}
function dispose(){mounted?.dispose();mounted=null}
window.BubbleMind3D=Object.freeze({mount,dispose});
})();