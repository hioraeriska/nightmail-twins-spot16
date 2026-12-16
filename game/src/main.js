'use strict';
/* The Night Mail Twins — 72 sacks x 12 slips = 864, 12 kinds, 8 sorters.
   Deterministic: every sack is seeded, so the twins are identical on
   every machine and the 12 slips are always exactly 12. */
const HALLS=[
 {name:'PARCEL HALL',wall:'#4a2c14',floor:'#2c1a0b',accent:'#e0a83c'},
 {name:'LETTER GALLERY',wall:'#26354d',floor:'#16202f',accent:'#7fb2e5'},
 {name:'TELEGRAM ROOM',wall:'#173d33',floor:'#0d2620',accent:'#5fd0a5'},
 {name:'STAMP VAULT',wall:'#4d1f33',floor:'#2f1220',accent:'#ef8fb8'},
 {name:'CUSTOMS SHED',wall:'#3d3a17',floor:'#25230d',accent:'#d8d05a'},
 {name:'AIRMAIL LOFT',wall:'#1d3a4d',floor:'#11242f',accent:'#6fd3e7'},
 {name:'REGISTER OFFICE',wall:'#40260f',floor:'#281708',accent:'#f0b26b'},
 {name:'DEAD-LETTER CELLAR',wall:'#33244d',floor:'#1f1730',accent:'#b79bf0'}];
const KINDS=['recoloured','taken away','shrunk','one extra','turned round','shifted',
 'count off by one','relabelled','swapped with its neighbour','mirrored',
 'postmark missing','seal broken'];
const SORTERS=[
 {n:'1 · MARA VOSS',sig:'recoloured · relabelled',q:'“Red ink is faster ink.”'},
 {n:'2 · OTTO BRINE',sig:'taken away · one extra',q:'“A sack weighs what I say.”'},
 {n:'3 · INES KETTLE',sig:'shrunk · turned round',q:'“Small parcels, small sins.”'},
 {n:'4 · HUGO FENN',sig:'shifted · swapped',q:'“Order is a rumour.”'},
 {n:'5 · LENA MARROW',sig:'count off · postmark missing',q:'“Nobody counts at 3 a.m.”'},
 {n:'6 · CASPAR REED',sig:'mirrored · seal broken',q:'“Wax forgives everything.”'},
 {n:'7 · NORA QUILL',sig:'relabelled · mirrored',q:'“Names are just addresses.”'},
 {n:'8 · EMIL THORN',sig:'seal broken · taken away',q:'“The train never waits.”'}];
const SIG=[[0,7],[1,3],[2,4],[5,8],[6,10],[9,11],[7,9],[11,1]];
const CULPRIT=5; /* Caspar Reed — mirrored + broken seals */
const ITEMS=['PARCEL','LETTER','CRATE','TUBE','BUNDLE','SACK','BOX','ROLL','CASE','TIN','FOLDER','CANISTER'];
const TOWNS=['ASHFORD','BRINE','KETTLE','FENN','MARROW','REED','QUILL','THORN','VOSS','OTTO','INES','HUGO'];
const PALETTE=['#c94f3d','#e0a83c','#5f9e6e','#4d7fb8','#8a5fb8','#d97b9f','#e5dcc3','#7a4a2b'];
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
let plate=0,score=0,streak=0,found=new Set(),pips=new Array(8).fill(0),
    seconds=299,loupe=false,mouse={x:260,y:260,panel:1},reticle={x:260,y:260},accused=false;
const $=id=>document.getElementById(id);
const cvA=$('cvA'),cvB=$('cvB');
function buildPlate(p){
  const r=rng(9000+p*7919),hall=HALLS[p%8],night=Math.floor(p/8)+1;
  const cells=[];
  for(let i=0;i<36;i++){
    const col=i%6,row=Math.floor(i/6);
    cells.push({x:52+col*84,y:82+row*70,item:ITEMS[Math.floor(r()*12)],
      town:TOWNS[Math.floor(r()*12)],color:PALETTE[Math.floor(r()*8)],
      size:0.82+r()*0.36,rot:(r()-0.5)*0.24,seal:r()>0.35,mark:Math.floor(r()*90+10)});
  }
  /* 12 slips: one of each kind, on 12 distinct cells */
  const order=[...cells.keys()];
  for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  const diffs=order.slice(0,12).map((cell,kind)=>({cell,kind}));
  return{hall,night,cells,diffs};
}
let cur=buildPlate(0);
function drawItem(ctx,c,mod){
  const s=c.size*(mod==='shrunk'?0.55:1);
  ctx.save();ctx.translate(c.x+(mod==='shifted'?16:0),c.y);
  ctx.rotate(c.rot+(mod==='turned'?0.9:0));if(mod==='mirrored')ctx.scale(-1,1);
  ctx.scale(s,s);
  ctx.fillStyle=mod==='recoloured'?'#37b6a2':c.color;
  ctx.strokeStyle='#1c1206';ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(-30,-22,60,44,5);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(20,12,4,.55)';ctx.beginPath();
  ctx.moveTo(-30,0);ctx.lineTo(30,0);ctx.moveTo(0,-22);ctx.lineTo(0,22);ctx.stroke();
  /* stamp */
  if(mod!=='postmark'){
    ctx.fillStyle='#f3e5c3';ctx.fillRect(14,-20,14,16);
    ctx.strokeStyle='#8c1d18';ctx.strokeRect(14,-20,14,16);
    ctx.fillStyle='#8c1d18';ctx.font='bold 9px Georgia';ctx.textAlign='center';
    ctx.fillText(String(mod==='count'?c.mark+1:c.mark),21,-9);
  }
  /* wax seal */
  if(c.seal){
    ctx.fillStyle=mod==='seal'?'#5a4632':'#a31f18';
    ctx.beginPath();ctx.arc(-18,12,8,0,7);ctx.fill();
    if(mod==='seal'){ctx.strokeStyle='#f3e5c3';ctx.beginPath();
      ctx.moveTo(-24,6);ctx.lineTo(-12,18);ctx.moveTo(-12,6);ctx.lineTo(-24,18);ctx.stroke();}
  }
  ctx.fillStyle='#241708';ctx.font='bold 10px Georgia';ctx.textAlign='center';
  ctx.fillText(c.item,0,-4);
  ctx.font='9px Georgia';
  ctx.fillText(mod==='relabelled'?'NOWHERE':c.town,0,17);
  ctx.restore();
}
function draw(cv,twin){
  const ctx=cv.getContext('2d'),{hall,cells,diffs}=cur;
  ctx.fillStyle=hall.wall;ctx.fillRect(0,0,520,520);
  ctx.fillStyle=hall.floor;ctx.fillRect(0,470,520,50);
  ctx.fillStyle=hall.accent;ctx.font='900 25px Georgia';ctx.textAlign='left';
  ctx.fillText(hall.name+' — NIGHT '+cur.night,16,34);
  ctx.font='bold 15px Georgia';ctx.fillStyle='#f3e5c3';
  ctx.fillText(twin?'AFTER THE SORTER':'AS SEALED',16,56);
  ctx.textAlign='right';ctx.fillText(found.size+'/12',504,34);
  /* shelves */
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=5;
  for(let row=0;row<6;row++){ctx.beginPath();ctx.moveTo(8,114+row*70);ctx.lineTo(512,114+row*70);ctx.stroke();}
  const modByCell={};
  if(twin)for(const d of diffs)modByCell[d.cell]=
    ['recoloured','taken','shrunk','extra','turned','shifted','count','relabelled','swapped','mirrored','postmark','seal'][d.kind];
  cells.forEach((c,i)=>{
    const mod=modByCell[i];
    if(twin&&mod==='taken')return;
    let cell=c;
    if(twin&&mod==='swapped')cell={...cells[(i+1)%36],x:c.x,y:c.y};
    drawItem(ctx,cell,twin?mod:null);
    if(twin&&mod==='extra')drawItem(ctx,{...c,x:c.x+34,y:c.y+26,size:c.size*0.6},null);
  });
  /* numbered gold rings on stamped slips, both twins */
  let n=0;
  for(const d of diffs){
    if(!found.has(d.kind))continue;n++;
    const c=cells[d.cell];
    ctx.strokeStyle='#ffd977';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(c.x,c.y,40,0,7);ctx.stroke();
    ctx.fillStyle='#8c1d18';ctx.beginPath();ctx.arc(c.x+34,c.y-34,13,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='900 14px Georgia';ctx.textAlign='center';
    ctx.fillText(String(n),c.x+34,c.y-29);
  }
  if(!twin){ctx.strokeStyle='#fff';ctx.lineWidth=2;
    ctx.strokeRect(reticle.x-14,reticle.y-14,28,28);}
  if(loupe&&twin===mouse.panel){
    ctx.save();ctx.beginPath();ctx.arc(mouse.x,mouse.y,74,0,7);ctx.clip();
    ctx.translate(mouse.x,mouse.y);ctx.scale(2.4,2.4);ctx.translate(-mouse.x,-mouse.y);
    ctx.fillStyle=hall.wall;ctx.fillRect(0,0,520,520);
    cells.forEach((c,i)=>{const mod=modByCell[i];
      if(twin&&mod==='taken')return;drawItem(ctx,c,twin?mod:null);});
    ctx.restore();
    ctx.strokeStyle='#c9962e';ctx.lineWidth=7;
    ctx.beginPath();ctx.arc(mouse.x,mouse.y,74,0,7);ctx.stroke();
    ctx.fillStyle='#ffd977';ctx.font='900 15px Georgia';ctx.textAlign='center';
    ctx.fillText('LOUPE 2.4×',mouse.x,mouse.y-84);
  }
}
function render(){draw(cvA,false);draw(cvB,true);
  $('plate').textContent='SACK '+(plate+1)+'/72';
  $('found').textContent=found.size+'/12 STAMPED';
  $('score').textContent='SCORE '+score;
  $('labA').textContent=cur.hall.name+' · NIGHT '+cur.night+' — AS SEALED';
  $('labB').textContent=cur.hall.name+' · NIGHT '+cur.night+' — AFTER THE SORTER';
  document.querySelectorAll('.suspect .pips').forEach((el,i)=>{
    el.textContent='●'.repeat(Math.min(pips[i],8))+'○'.repeat(Math.max(0,8-pips[i]));});
}
function stamp(x,y){
  let best=null,bd=1e9;
  for(const d of cur.diffs){const c=cur.cells[d.cell];
    const dist=Math.hypot(c.x-x,c.y-y);if(dist<bd){bd=dist;best=d;}}
  if(best&&bd<52&&!found.has(best.kind)){
    found.add(best.kind);streak++;const gain=100+streak*10;score+=gain;
    SIG.forEach((kinds,i)=>{if(kinds.includes(best.kind))pips[i]++;});
    const li=document.createElement('li');
    li.textContent='Sack '+(plate+1)+' — '+KINDS[best.kind]+' (+'+gain+'). '+
      SORTERS[CULPRIT].q;
    const led=$('ledger');
    if(led.querySelector('.dim'))led.innerHTML='';
    led.prepend(li);
    $('msg').textContent=found.size===12
      ?'Sack clean: 12/12. Next sack, or name the sorter — the pips do not lie.'
      :'Stamped: '+KINDS[best.kind]+'. '+(12-found.size)+' slips still hiding in this sack.';
  }else if(best&&found.has(best.kind)){
    $('msg').textContent='Already stamped. The ledger remembers.';
  }else{
    streak=0;score=Math.max(0,score-25);
    $('msg').textContent='False stamp −25. The twin forgives nothing.';
  }
  render();
}
function nextPlate(){plate=(plate+1)%72;cur=buildPlate(plate);found=new Set();render();
  $('msg').textContent='Sack '+(plate+1)+' of 72 — '+cur.hall.name+', night '+cur.night+'. Twelve fresh slips.';}
function accuse(i){
  if(accused)return;accused=true;
  if(i===CULPRIT){score+=400;$('msg').textContent='CASE CLOSED: '+SORTERS[i].n+
    ' re-sealed all 72 sacks. 864 slips, one signature. +400.';}
  else{score=Math.max(0,score-150);$('msg').textContent='Wrong sorter −150. '+
    SORTERS[i].n+' walks. Read the pips again.';accused=false;}
  render();
}
SORTERS.forEach((s,i)=>{
  const b=document.createElement('button');b.className='suspect';
  b.innerHTML='<b>'+s.n+'</b><i>'+s.sig+' — '+s.q+'</i><div class="pips"></div>';
  b.onclick=()=>accuse(i);$('suspects').appendChild(b);
});
for(const[cv,twin]of[[cvA,false],[cvB,true]]){
  cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();
    stamp((e.clientX-r.left)*520/r.width,(e.clientY-r.top)*520/r.height);});
  cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();
    mouse={x:(e.clientX-r.left)*520/r.width,y:(e.clientY-r.top)*520/r.height,panel:twin};
    if(loupe)render();});
}
$('next').onclick=nextPlate;
$('loupeBtn').onclick=()=>{loupe=!loupe;render();};
$('hint').onclick=()=>{
  const left=cur.diffs.filter(d=>!found.has(d.kind));
  if(!left.length)return;score=Math.max(0,score-40);
  const c=cur.cells[left[0].cell];reticle={x:c.x,y:c.y};
  $('msg').textContent='Hint −40: look inside the white reticle on the sealed twin.';
  render();};
document.addEventListener('keydown',e=>{
  const step=26;
  if(e.key==='ArrowLeft')reticle.x-=step;
  else if(e.key==='ArrowRight')reticle.x+=step;
  else if(e.key==='ArrowUp')reticle.y-=step;
  else if(e.key==='ArrowDown')reticle.y+=step;
  else if(e.key==='Enter')stamp(reticle.x,reticle.y);
  else if(e.key==='h'||e.key==='H')$('hint').click();
  else if(e.key==='l'||e.key==='L')$('loupeBtn').click();
  else if(e.key==='n'||e.key==='N')nextPlate();
  else if(e.key>='1'&&e.key<='8')accuse(Number(e.key)-1);
  else return;
  e.preventDefault();render();
});
setInterval(()=>{if(seconds>0)seconds--;
  $('clock').textContent='TRAIN '+String(Math.floor(seconds/60)).padStart(2,'0')+
    ':'+String(seconds%60).padStart(2,'0');},1000);
/* screenshot presets: ?shot=0..3 */
const shot=new URLSearchParams(location.search).get('shot');
if(shot!==null){
  const presets=[{p:0,f:7,loupe:true},{p:9,f:5,loupe:false},
                 {p:26,f:9,loupe:true},{p:57,f:6,loupe:false}];
  const s=presets[Number(shot)%4];
  plate=s.p;cur=buildPlate(plate);
  cur.diffs.slice(0,s.f).forEach(d=>{found.add(d.kind);
    SIG.forEach((kinds,i)=>{if(kinds.includes(d.kind))pips[i]++;});});
  score=found.size*140;loupe=s.loupe;mouse={x:300,y:250,panel:true};
  const li=document.createElement('li');
  li.textContent='Sack '+(plate+1)+' — mirrored (+170). '+SORTERS[CULPRIT].q;
  $('ledger').innerHTML='';$('ledger').appendChild(li);
  const li2=document.createElement('li');
  li2.textContent='Sack '+(plate+1)+' — seal broken (+160). “Wax forgives everything.”';
  $('ledger').appendChild(li2);
}
render();
