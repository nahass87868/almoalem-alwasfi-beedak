// © 2026 احمد النحاس (Ahmad Nahass). جميع الحقوق محفوظة. All rights reserved.
// @ts-nocheck — منقول من النسخة القديمة؛ فحص الأنواع الصارم بالمرحلة الجاية.
import './styles.css'
import {$,still} from './dom.ts'
import {load,save} from './state.ts'
import {f,same,dist,traces,shapeInfo} from './geometry.ts'
import {project,drawBoard} from './board2d.ts'
import {createView3d} from './view3d.ts'
const APP:any={D:load(),pend:null,chain:[],snap:.5,ox:0,oy:0,k:32,W:0,Hh:0,msg:'',ft:90,fraf:0,tool:'pt',sel:null,on3:false};
let hist:string[]=[],redo:string[]=[],fv=0,target=90;
const store=()=>save(APP.D);
function draw(){if(APP.on3){say();view3d.r3();return}drawBoard(g,APP);say()}
const cv=$('cv'),g=cv.getContext('2d'),info=$('info');
const mark=()=>{redo.length=0;hist.push(JSON.stringify(APP.D));if(hist.length>100)hist.shift()};
const cs=()=>{const r=APP.ft*Math.PI/180;return[Math.cos(r),Math.sin(r)]};
const pos=(p:any,kind:string)=>project(APP,p,kind);
const world=(X,Y,kind)=>{const[c,s]=cs(),q=v=>+(Math.round(v/APP.snap)*APP.snap).toFixed(2)||0,v=(Y-APP.oy)/APP.k/(kind=='h'?.9*c+s:1);return[q((X-APP.ox)/APP.k+(kind=='h'?.5*v*c:0)),q(v)]};
const sync=()=>{$('bt').value=APP.ft;$('bdeg').textContent=Math.round(APP.ft)+'°';$('bplay').textContent=APP.fraf?'وقّف':APP.ft>=89?'افتح':'اطوي';if(APP.W)draw()};
const stop=()=>{cancelAnimationFrame(APP.fraf);APP.fraf=0;fv=0;target=APP.ft};
function fold(to){target=to;if(still){APP.ft=to;return sync()}let last=performance.now();const tick=now=>{const dt=Math.max(0,Math.min((now-last)/1000,.05)),w=10;last=now;fv+=(-w*w*(APP.ft-target)-2*w*fv)*dt;APP.ft+=fv*dt;if(Math.abs(APP.ft-target)<.1&&Math.abs(fv)<1){APP.ft=target;fv=0;APP.fraf=0}else APP.fraf=requestAnimationFrame(tick);sync()};APP.fraf=requestAnimationFrame(tick);sync()}
$('bplay').onclick=()=>{if(APP.fraf){stop();sync()}else fold(APP.ft>=89?0:90)};
$('bt').oninput=e=>{stop();APP.ft=target=+e.target.value;sync()};
function say(){
 const P=i=>APP.D.p.find(p=>p.id==i);if(APP.sel&&!APP.sel.ids.every(P))APP.sel=null;
 let t=APP.msg,on=false;
 if(!APP.on3&&APP.pend)t="هلأ المس على الخط المتقطع لتحط a'";
 else if(!APP.on3&&APP.sel){const q=APP.sel.ids.map(P),nm=q.map(p=>p.name).join(''),a=q[0];on=APP.D.t.includes(APP.sel.ids.join('-'));
  t=q.length==1?`${nm}: فاصلة ${f(a.x)}، بعد ${f(a.y)}، ارتفاع ${f(a.z)}`:q.length==2?`${nm}: الطول الحقيقي ${f(dist(a,q[1]))}`:`${nm}: ${shapeInfo(APP.D,APP.sel.ids)}`;
  if(on)t+=traces(APP.D).notes.filter(x=>x.startsWith(nm+' ')||x.startsWith(nm+':')).map(x=>' · '+x).join('')}
 else if(!APP.on3&&APP.tool!='pt'&&APP.chain.length)t=APP.tool=='ln'?'مستقيم: حدّد النقطة التانية.':APP.chain.length<3?`مستوي: ${APP.chain.length} من 3 نقاط على الأقل.`:'كمّل رؤوس، أو سكّر المستوي.';
 else if(!APP.on3&&!APP.msg)t={pt:'نقطة: المس الشبكة لتحط a.',ln:'مستقيم: المس النقطة الأولى، جديدة أو موجودة.',sh:'مستوي: المس رؤوسه بالترتيب، 3 على الأقل.',er:'ممحاة: المس أو اسحب فوق اللي بدك تمسحه.'}[APP.tool];
 const closing=APP.tool=='sh'&&APP.chain.length>2;if(info.textContent!==t)info.textContent=t;$('card').hidden=!t&&!APP.on3;$('acts').hidden=APP.on3||!!APP.pend||(!APP.sel&&!closing);$('del').hidden=!APP.sel;$('ok').textContent=closing?'سكّر المستوي':'تم';
 $('btr').hidden=!APP.sel||APP.sel.ids.length<2;$('btr').setAttribute('aria-pressed',on);
 $('bu').disabled=!hist.length&&!APP.pend&&!APP.chain.length;$('br').disabled=!redo.length;
}
function hit(X,Y){let best=null,m=22;for(const p of APP.D.p)for(const kind of['h','f']){const q=pos(p,kind),d=Math.hypot(q[0]-X,q[1]-Y);if(d<m){m=d;best={p,kind}}}return best}
function under(X:number,Y:number){
 const h=hit(X,Y);if(h)return{ids:[h.p.id]};
 const P=(i:number)=>APP.D.p.find((p:any)=>p.id==i);
 const dseg=(a:number,b:number)=>Math.min(...['h','f'].map(kind=>{const A=pos(P(a),kind),B=pos(P(b),kind),dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((X-A[0])*dx+(Y-A[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(A[0]+t*dx-X,A[1]+t*dy-Y)}));
 let best:any=null,m=24;
 for(const l of APP.D.l){const d=dseg(l[0],l[1]);if(d<m){m=d;best={ids:l}}}
 for(const s of APP.D.s)s.forEach((i:number,j:number)=>{const d=dseg(i,s[(j+1)%s.length]);if(d<m){m=d;best={ids:s}}});
 return best}
function removeIds(q:number[]){
 if(q.length==1){APP.D.p=APP.D.p.filter((p:any)=>p.id!==q[0]);APP.D.l=APP.D.l.filter((l:number[])=>!l.includes(q[0]));APP.D.s=APP.D.s.filter((x:number[])=>!x.includes(q[0]))}
 else if(q.length==2)APP.D.l=APP.D.l.filter((l:number[])=>!same(l,q));else APP.D.s=APP.D.s.filter((x:number[])=>x.join('-')!==q.join('-'));
 APP.D.t=APP.D.t.filter((x:string)=>x!==q.join('-'))}
function eraseAt(q:number[]){const o=under(q[0],q[1]);if(!o)return;if(!st.marked){mark();st.marked=true}removeIds(o.ids);reset();store();draw()}
function close(){mark();const q=APP.chain;APP.D.s.push(q);APP.sel={ids:q};APP.chain=[]}
function use(id){
 APP.msg='';
 if(APP.tool=='pt'){APP.sel={ids:[id]};APP.chain=[id];return}
 if(APP.tool=='ln'){if(APP.chain[0]===id)return;APP.sel=null;APP.chain.push(id);if(APP.chain.length<2)return;const e=APP.D.l.find(x=>same(x,APP.chain));if(!e){mark();APP.D.l.push(APP.chain)}APP.sel={ids:e||APP.chain};APP.chain=[];return}
 if(id===APP.chain[0]&&APP.chain.length>2)return close();
 if(!APP.chain.includes(id)){APP.chain.push(id);APP.sel=null}
}
function tap(X,Y){
 menu(false);APP.msg='';
 const h=hit(X,Y),[x,v]=world(X,Y,APP.pend?'f':'h');
 if(APP.pend){mark();const i=APP.D.n++;APP.D.p.push({id:i,name:String.fromCharCode(65+i%26)+(i>25?Math.floor(i/26):''),x:APP.pend.x,y:APP.pend.y,z:-v||0});APP.pend=null;APP.sel=null;if(APP.tool!='pt')use(i);else APP.chain=[]}
 else if(h)use(h.p.id);
 else{
  const e=under(X,Y);
  if(e&&(APP.tool=='pt'||!APP.chain.length)){APP.sel={ids:e.ids};APP.chain=[]}else{APP.sel=null;if(APP.tool=='pt')APP.chain=[];APP.pend={x,y:v}}
 }
 store();draw();
}
const ptr=new Map();let st=null;
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left-cv.clientLeft,e.clientY-r.top-cv.clientTop]};
const zoom=(z,X,Y)=>{const nk=Math.max(2,Math.min(300,APP.k*z));APP.ox=X-(X-APP.ox)*nk/APP.k;APP.oy=Y-(Y-APP.oy)*nk/APP.k;APP.k=nk};
cv.onpointerdown=e=>{if(APP.fraf){stop();sync()}cv.setPointerCapture(e.pointerId);const q=at(e);ptr.set(e.pointerId,q);if(ptr.size==1){const er=APP.tool=='er'&&!APP.on3;st={from:q,hit:er?null:hit(...q),moved:false,multi:false,erase:er,marked:false};if(er)eraseAt(q)}else if(st)st.multi=true};
cv.onpointermove=e=>{
 const old=ptr.get(e.pointerId);if(!old||!st)return;const q=at(e);
 if(ptr.size==2){const o=[...ptr].find(([id])=>id!=e.pointerId)[1],d0=Math.hypot(old[0]-o[0],old[1]-o[1]),d1=Math.hypot(q[0]-o[0],q[1]-o[1]);APP.ox+=(q[0]-old[0])/2;APP.oy+=(q[1]-old[1])/2;if(d0>0)zoom(d1/d0,(q[0]+o[0])/2,(q[1]+o[1])/2)}
 else{
  if(st.erase&&!st.multi){eraseAt(q);ptr.set(e.pointerId,q);return}
  if(!st.moved&&Math.hypot(q[0]-st.from[0],q[1]-st.from[1])<8)return;
  if(st.hit&&!st.multi){if(!st.moved)mark();const[x,v]=world(...q,st.hit.kind),p=st.hit.p;p.x=x;if(st.hit.kind=='h')p.y=v;else p.z=-v||0;APP.msg=`${p.name}: فاصلة ${f(p.x)}، بعد ${f(p.y)}، ارتفاع ${f(p.z)}`}
  else{const from=st.moved?old:st.from;APP.ox+=q[0]-from[0];APP.oy+=q[1]-from[1]}
  st.moved=true;
 }
 ptr.set(e.pointerId,q);draw();
};
const end=e=>{if(!ptr.delete(e.pointerId))return;if(!ptr.size&&st){if(e.type=='pointerup'&&!st.moved&&!st.multi&&!st.erase)tap(...at(e));else store();st=null}};
cv.onpointerup=cv.onpointercancel=end;
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),...at(e));draw()},{passive:false});
function size(){if(cv.hidden||!cv.clientWidth)return;const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!APP.W){APP.ox=w/2;APP.oy=h/2}else{APP.ox+=(w-APP.W)/2;APP.oy+=(h-APP.Hh)/2}APP.W=w;APP.Hh=h;cv.width=w*d;cv.height=h*d;draw()}
const reset=()=>{APP.pend=null;APP.chain=[];APP.sel=null;APP.msg=''};
function fit(){
 const side=APP.Hh<=540&&APP.W>600?350:0,top=70,bot=side?20:210,h=Math.max(120,APP.Hh-top-bot);
 if(!APP.D.p.length){APP.ox=side+(APP.W-side)/2;APP.oy=APP.Hh/2;APP.k=32;return}
 const tp=traces(APP.D).pts,xs=[0,...APP.D.p.map(p=>p.x),...tp.map(q=>q.x)],ys=[0,...APP.D.p.flatMap(p=>[p.y,-p.z]),...tp.map(q=>q.kind=='h'?q.y:-q.z)];
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 APP.k=Math.max(8,Math.min(48,(APP.W-side-60)/(x1-x0||1),(h-30)/(y1-y0||1)));
 APP.ox=side+(APP.W-side)/2-(x0+x1)/2*APP.k;APP.oy=top+h/2-(y0+y1)/2*APP.k;
}
function example(pts,l,sh,t,ids){mark();APP.D={p:pts.map(([x,y,z],id)=>({id,name:String.fromCharCode(65+id),x,y,z})),l,s:sh,n:pts.length,t};reset();APP.sel={ids};menu(false);fit();store();draw()}
$('broof').onclick=()=>example([[-3,1,2],[3,1,2],[3,4,4],[-3,4,4]],[],[[0,1,2,3]],[],[0,1,2,3]);
$('bpyr').onclick=()=>example([[-3,1,2],[3,1,2],[3,7,2],[-3,7,2],[0,4,5]],[],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],[],[0,1,4]);
$('bline').onclick=()=>example([[-3,1,4],[2,4,1]],[[0,1]],[],['0-1'],[0,1]);
const menu=o=>{$('menu').hidden=!o;$('bm').setAttribute('aria-expanded',o)};
$('bm').onclick=()=>menu($('menu').hidden);
$('ok').onclick=()=>{if(APP.tool=='sh'&&APP.chain.length>2)close();else reset();store();draw()};
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{reset();APP.tool=b.dataset.t;document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
$('btr').onclick=()=>{const k_=APP.sel.ids.join('-');mark();APP.D.t=APP.D.t.includes(k_)?APP.D.t.filter(x=>x!==k_):[...APP.D.t,k_];store();draw()};
$('del').onclick=()=>{mark();removeIds(APP.sel.ids);reset();store();draw()};
let arm=0;
$('wipe').onclick=()=>{const b=$('wipe');if(!arm){b.textContent='أكيد؟';arm=setTimeout(()=>{arm=0;b.textContent='مسح'},2500);return}
 clearTimeout(arm);arm=0;b.textContent='مسح';mark();APP.D={p:[],l:[],s:[],n:0,t:[]};reset();store();menu(false);fit();draw()};
$('bu').onclick=()=>{APP.msg='';if(APP.pend)APP.pend=null;else if(APP.tool!='pt'&&APP.tool!='er'&&APP.chain.length)APP.chain.pop();else{if(hist.length){redo.push(JSON.stringify(APP.D));APP.D=JSON.parse(hist.pop()!);APP.D.t=APP.D.t||[];store()}APP.chain=[]}APP.sel=null;draw()};
$('br').onclick=()=>{APP.msg='';if(redo.length){hist.push(JSON.stringify(APP.D));APP.D=JSON.parse(redo.pop()!);APP.D.t=APP.D.t||[];store()}reset();draw()};
$('bs').onclick=()=>{APP.snap=APP.snap==1?.5:APP.snap==.5?.1:1;$('bs').textContent=APP.snap+' سم';draw()};
$('bc').onclick=()=>{menu(false);if(APP.on3)view3d.home();else{fit();draw()}};
addEventListener('pointerdown',e=>{if(!e.target.closest('.mwrap'))menu(false)});
addEventListener('keydown',e=>{const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='z',n=['1','2','3','4'].indexOf(e.key);
 if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()=='y'||(e.shiftKey&&e.key.toLowerCase()=='z'))){e.preventDefault();$('br').click();return}
 if(z){e.preventDefault();$('bu').click()}else if(e.key=='Escape'){reset();menu(false);draw()}else if((e.key=='Delete'||e.key=='Backspace')&&APP.sel&&!APP.on3){e.preventDefault();$('del').click()}else if(n>=0&&!APP.on3)document.querySelectorAll('[data-t]')[n].click()});
cv.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&!ptr.size)cv.style.cursor=APP.tool=='er'?'cell':hit(...at(e))?'pointer':'crosshair'});
const view3d=createView3d(APP,{fold,menu,sync,say,size,stop});
$('b3').onclick=()=>view3d.toggle3d();$('b2').onclick=()=>view3d.back2d();
$('babout').onclick=()=>{menu(false);reset();APP.msg='© 2026 احمد النحاس · Ahmad Nahass. جميع الحقوق محفوظة. للاستخدام التعليمي، ويُمنع النسخ أو إعادة النشر دون إذن.';draw()};
addEventListener('resize',size);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>APP.W&&draw());
document.fonts&&document.fonts.load("italic 500 16px 'STIX Two Text'").then(()=>APP.W&&draw());
new ResizeObserver(size).observe(cv);new ResizeObserver(()=>view3d.r3()).observe($('v3'));size();