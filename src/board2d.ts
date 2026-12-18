// © 2026 احمد النحاس (Ahmad Nahass). جميع الحقوق محفوظة. All rights reserved.
// @ts-nocheck — منقول حرفياً من النسخة القديمة؛ التشديد بالأنواع بالمرحلة الجاية.
import {traces} from './geometry.ts'
export const project=(v:any,p:any,kind:string)=>{const r=v.ft*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return kind=='h'?[v.ox+(p.x-.5*p.y*c)*v.k,v.oy+p.y*(.9*c+s)*v.k]:kind=='A'?[v.ox+(p.x-.5*p.y)*v.k,v.oy+(.9*p.y-p.z)*v.k]:[v.ox+p.x*v.k,v.oy-p.z*v.k]}
export function drawBoard(g:CanvasRenderingContext2D,APP:any){
 const pos=(p:any,kind:string)=>project(APP,p,kind)
 const css=getComputedStyle(document.documentElement),c=n=>css.getPropertyValue('--'+n).trim(),d=devicePixelRatio||1;
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,APP.W,APP.Hh);
 const ln=(a,b,col,w=1,dash=[])=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])};
 const tx=(s,x,y,col)=>{g.fillStyle=col;g.fillText(s,x,y)};
 g.font="500 13px 'STIX Two Text','IBM Plex Sans Arabic',serif";g.textAlign='center';g.direction='ltr';
 if(APP.snap<1&&APP.snap*APP.k>=8){g.globalAlpha=.55;
  for(let i=Math.ceil(-APP.ox/APP.k/APP.snap);i*APP.snap<=(APP.W-APP.ox)/APP.k;i++){const X=Math.round(APP.ox+i*APP.snap*APP.k)+.5;ln([X,0],[X,APP.Hh],c('line'),.5)}
  for(let i=Math.ceil(-APP.oy/APP.k/APP.snap);i*APP.snap<=(APP.Hh-APP.oy)/APP.k;i++){const Y=Math.round(APP.oy+i*APP.snap*APP.k)+.5;ln([0,Y],[APP.W,Y],c('line'),.5)}g.globalAlpha=1}
 const step=[1,2,5,10,20,50].find(s=>s*APP.k>=22)||100;
 for(let i=Math.ceil(-APP.ox/APP.k);i<=(APP.W-APP.ox)/APP.k;i++)if(APP.k>=10||i%step==0)ln([Math.round(APP.ox+i*APP.k)+.5,0],[Math.round(APP.ox+i*APP.k)+.5,APP.Hh],c('line'),i%5?.6:1.2);
 for(let i=Math.ceil(-APP.oy/APP.k);i<=(APP.Hh-APP.oy)/APP.k;i++)if(APP.k>=10||i%step==0)ln([0,Math.round(APP.oy+i*APP.k)+.5],[APP.W,Math.round(APP.oy+i*APP.k)+.5],c('line'),i%5?.6:1.2);
 ln([0,APP.oy],[APP.W,APP.oy],c('ink'),2.5);ln([APP.ox,0],[APP.ox,APP.Hh],c('soft'),1.5);
 const ly=Math.max(14,Math.min(APP.Hh-6,APP.oy+15)),lx=Math.max(16,Math.min(APP.W-16,APP.ox-13));
 for(let i=Math.ceil(-APP.ox/APP.k/step)*step;i<=(APP.W-APP.ox)/APP.k;i+=step)if(i)tx(i,APP.ox+i*APP.k,ly,c('ink'));
 for(let i=Math.ceil(-APP.oy/APP.k/step)*step;i<=(APP.Hh-APP.oy)/APP.k;i+=step)if(i)tx(Math.abs(i),lx,APP.oy+i*APP.k+4,c('ink'));
 tx('0',APP.ox-9,APP.oy+15,c('ink'));tx('x',12,APP.oy-6,c('ink'));tx('y',APP.W-12,APP.oy-6,c('ink'));
 g.direction='rtl';tx('ارتفاع',APP.ox+28,72,c('f'));tx('بعد',APP.ox+22,APP.Hh-170,c('h'));g.direction='ltr';
 const P=i=>APP.D.p.find(p=>p.id==i);
 if(APP.ft<89.5){g.beginPath();[[-999,0],[999,0],[999,999],[-999,999]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](...pos({x,y},'h')));g.closePath();g.globalAlpha=.35*(1-APP.ft/90);g.fillStyle=c('sage');g.fill();g.globalAlpha=1}
 for(const kind of ['h','f']){
  const col=c(kind);
  for(const s of APP.D.s){g.beginPath();s.forEach((i,j)=>g[j?'lineTo':'moveTo'](...pos(P(i),kind)));g.closePath();g.globalAlpha=.15;g.fillStyle=col;g.fill();g.globalAlpha=1;g.strokeStyle=col;g.lineWidth=2.5;g.stroke()}
  for(const[a,b]of APP.D.l)ln(pos(P(a),kind),pos(P(b),kind),col,2.5);
  for(let j=1;j<APP.chain.length;j++)ln(pos(P(APP.chain[j-1]),kind),pos(P(APP.chain[j]),kind),c('red'),2);
 }
 if(APP.D.t.length){const t=traces(APP.D),span=2*(APP.W+APP.Hh+Math.abs(APP.ox)+Math.abs(APP.oy))/APP.k;
  for(const l of t.lines){ln(pos(l.at(-span),l.kind),pos(l.at(span),l.kind),c(l.kind),2,[10,4,2,4]);const q=pos(l.at(3),l.kind);tx(l.tag,q[0],q[1]-8,c(l.kind))}
  for(const q of t.pts){const h=pos(q,q.kind);ln(pos(q.a,q.kind),h,c(q.kind),1.5,[5,4]);ln(pos(q.b,q.kind),h,c(q.kind),1.5,[5,4]);ln(h,pos({x:q.x,y:0},'h'),c('soft'),1,[2,3]);g.fillStyle=c(q.kind);g.fillRect(h[0]-5,h[1]-5,10,10);tx(q.tag,h[0]+14,h[1]+14,c('ink'))}}
 if(APP.sel&&APP.sel.ids.length>1&&APP.sel.ids.every(P)){g.globalAlpha=.55;const q=APP.sel.ids;for(const kind of['h','f'])q.forEach((i,j)=>{if(j||q.length>2)ln(pos(P(i),kind),pos(P(q[(j+q.length-1)%q.length]),kind),c('peach'),9)});g.globalAlpha=1}
 g.font="italic 500 16px 'STIX Two Text',serif";
 for(const p of APP.D.p){
  const a=pos(p,'h'),b=pos(p,'f');const m=pos({x:p.x,y:0},'h');ln(a,m,c('soft'),1,[4,3]);ln(m,b,c('soft'),1,[4,3]);
  for(const[q,kind,nm]of[[a,'h',p.name.toLowerCase()],[b,'f',p.name.toLowerCase()+"'"]]){g.beginPath();g.arc(q[0],q[1],APP.chain.includes(p.id)?7:5,0,7);g.fillStyle=c(APP.chain.includes(p.id)?'red':kind);g.fill();tx(nm,q[0]+(kind=='h'?-12:12),q[1]-7,c('ink'))}
 }
 if(APP.ft<89.5){const al=(1-APP.ft/90)*.8,col=c('ink'),S=i=>pos(P(i),'A');g.globalAlpha=al;
  for(const s of APP.D.s){g.beginPath();s.forEach((i,j)=>g[j?'lineTo':'moveTo'](...S(i)));g.closePath();g.fillStyle=c('peach');g.fill();g.strokeStyle=col;g.lineWidth=2;g.stroke()}
  for(const[a,b]of APP.D.l)ln(S(a),S(b),col,3);
  for(const p of APP.D.p){const A=pos(p,'A');ln(A,pos(p,'h'),c('soft'),1,[2,3]);ln(A,pos(p,'f'),c('soft'),1,[2,3]);g.beginPath();g.arc(A[0],A[1],5,0,7);g.fillStyle=col;g.fill();tx(p.name,A[0]-10,A[1]-8,col)}
  g.globalAlpha=1}
 if(APP.pend){const q=pos({x:APP.pend.x,y:APP.pend.y},'h');ln([APP.ox+APP.pend.x*APP.k,0],[APP.ox+APP.pend.x*APP.k,APP.Hh],c('red'),1.5,[6,4]);g.beginPath();g.arc(q[0],q[1],6,0,7);g.fillStyle=c('red');g.fill()}
}
