// © 2026 احمد النحاس (Ahmad Nahass). جميع الحقوق محفوظة. All rights reserved.
// @ts-nocheck — منقول من النسخة القديمة؛ فحص الأنواع الصارم بالمرحلة الجاية.
import {$,still} from './dom.ts'
import {f,traces} from './geometry.ts'
export function createView3d(APP:any,api:any){
const {fold,menu,sync,say,size,stop}=api;
let bars=[],balls=[],GS,GC,planes=[],px=0,py=0,anim=0,busy=false,leaving=false,T3,R,S,cam,root,hG,fade=[],labels=[],sig='',m=0,mv=0,mt=0,mraf=0,last3=0,az=.6,el=.42,zf=1,vaz=0;
const v3=$('v3'),lerp=(a,b,u)=>a+(b-a)*u;
const b3text=()=>{const up=APP.on3&&!leaving;document.querySelector('main').classList.toggle('in3d',APP.on3);$('fold').hidden=!APP.on3;$('views').hidden=!APP.on3;$('tools').hidden=APP.on3;$('b3').setAttribute('aria-pressed',up);$('b2').setAttribute('aria-pressed',!up)};
async function open3d(){
 APP.sel=null;APP.chain=[];menu(false);
 if(busy)return;
 if(!APP.D.p.length){APP.msg='ارسم نقطة أو شكل أول، أو جرّب مثال السقف.';return say()}
 if(!R){busy=true;APP.msg='عم حمّل المجسم…';say();
  try{T3=await import('three');R=new T3.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));v3.append(R.domElement);cam=new T3.OrthographicCamera();S=new T3.Scene();gizmo()}
  catch(e){APP.msg='ما قدرت شغّل العرض ثلاثي الأبعاد. تأكد من النت وجرّب كمان مرة.';return say()}
  finally{busy=false}}
 stop();APP.pend=null;APP.chain=[];APP.on3=true;leaving=false;m=mv=0;mt=1;az=.6;el=.42;zf=1;sig='';
 px=py=0;b3text();
 APP.msg=matchMedia('(pointer:fine)').matches?'اسحب لتدوّر، العجلة للتقريب، وShift للتحريك. المس نقطة لتعرفها.':'اسحب لتدوّر، وبإصبعين قرّب وحرّك. المس نقطة لتعرفها.';
 say();fold(0);kick();
}
function close3d(){leaving=true;mt=0;vaz=0;az=Math.atan2(Math.sin(az),Math.cos(az));b3text();fold(90);kick()}
function finish(){APP.on3=leaving=false;cancelAnimationFrame(mraf);mraf=0;APP.msg='';b3text();size()}
function kick(){if(!mraf){last3=performance.now();mraf=requestAnimationFrame(frame)}}
function frame(now){
 const dt=Math.max(0,Math.min((now-last3)/1000,.05));last3=now;
 if(still){m=mt;mv=0;vaz=0}
 mv+=(-90*(m-mt)-19*mv)*dt;m+=mv*dt;if(Math.abs(m-mt)<.002&&Math.abs(mv)<.02){m=mt;mv=0}
 az+=vaz*dt;vaz*=Math.exp(-4*dt);if(Math.abs(vaz)<.03)vaz=0;
 mraf=0;r3();
 if(leaving&&m===0&&APP.ft===90&&!APP.fraf)finish();else if(leaving||m!==mt||vaz)mraf=requestAnimationFrame(frame);
}
function gizmo(){
 GS=new T3.Scene();GC=new T3.OrthographicCamera(-1.5,1.5,1.5,-1.5,.1,50);
 const css=getComputedStyle(document.documentElement),col=(n:string)=>css.getPropertyValue('--'+n).trim();
 for(const[d,cl,t]of[[[1,0,0],'plum','فاصلة'],[[0,0,1],'h','بعد'],[[0,1,0],'f','ارتفاع']] as const){
  const v=new T3.Vector3(...d),m=new T3.Mesh(new T3.CylinderGeometry(.05,.05,1,8),new T3.MeshBasicMaterial({color:col(cl)}));
  m.position.copy(v).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),v);GS.add(m);
  const l=document.createElement('canvas');l.width=192;l.height=72;const x=l.getContext('2d');x.font="700 44px 'Readex Pro',sans-serif";x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle=col('sheet');x.strokeText(t,96,38);x.fillStyle=col(cl);x.fillText(t,96,38);
  const tex=new T3.CanvasTexture(l);tex.colorSpace=T3.SRGBColorSpace;const sp=new T3.Sprite(new T3.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sp.scale.set(1.2,.45,1);sp.position.copy(v).multiplyScalar(1.3);GS.add(sp)}
}
function build(){
 if(root){root.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});S.remove(root)}
 root=new T3.Group();hG=new T3.Group();const fG=new T3.Group(),sG=new T3.Group();root.add(hG,fG,sG);S.add(root);fade=[];labels=[];planes=[];bars=[];balls=[];
 const css=getComputedStyle(document.documentElement),c=n=>css.getPropertyValue('--'+n).trim(),V=(x,y,z)=>new T3.Vector3(x,y,z);
 const mat=(col,op,f)=>{const x=new T3.MeshBasicMaterial({color:c(col),transparent:f||op<1,opacity:op,side:T3.DoubleSide,depthWrite:op==1&&!f});if(f){x.userData.op=op;fade.push(x)}return x};
 const put=(g,geo,x)=>{const me=new T3.Mesh(geo,x);g.add(me);return me};
 const bar=(g,a,b,col,r,f)=>{const d=b.clone().sub(a),L=d.length();if(L<1e-6)return;const me=put(g,new T3.CylinderGeometry(r,r,L,12),mat(col,1,f));me.position.copy(a).add(b).multiplyScalar(.5);me.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());me.userData.r=r;bars.push(me)};
 const ball=(g,p,col,r,f)=>{const me=put(g,new T3.SphereGeometry(r,20,14),mat(col,1,f));me.position.copy(p);me.userData.r=r;balls.push(me)};
 const label=(g,t,p,f)=>{const l=document.createElement('canvas');l.width=l.height=128;const x=l.getContext('2d');x.font="italic 600 68px 'STIX Two Text',serif";x.lineWidth=10;x.strokeStyle=c('sheet');x.strokeText(t,30,76);x.fillStyle=c('plum');x.fillText(t,30,76);const tex=new T3.CanvasTexture(l);tex.colorSpace=T3.SRGBColorSpace;const s=new T3.Sprite(new T3.SpriteMaterial({map:tex,transparent:true,depthTest:false}));if(f){s.material.userData.op=1;fade.push(s.material)}s.center.set(0,0);s.position.copy(p);g.add(s);labels.push(s)};
 const face=(g,q,col,op,f)=>{const n=V(0,0,0);q.forEach((a,i)=>{const b=q[(i+1)%q.length];n.x+=(a.y-b.y)*(a.z+b.z);n.y+=(a.z-b.z)*(a.x+b.x);n.z+=(a.x-b.x)*(a.y+b.y)});const X=Math.abs(n.x),Y=Math.abs(n.y),Z=Math.abs(n.z);if(X+Y+Z<1e-6)return;const two=q.map(p=>X>=Y&&X>=Z?new T3.Vector2(p.y,p.z):Y>=Z?new T3.Vector2(p.x,p.z):new T3.Vector2(p.x,p.y));const geo=new T3.BufferGeometry().setFromPoints(q);geo.setIndex(T3.ShapeUtils.triangulateShape(two,[]).flat());put(g,geo,mat(col,op,f))};
 const N0=Math.ceil(Math.max(4,...APP.D.p.flatMap(p=>[Math.abs(p.x),Math.abs(p.y),Math.abs(p.z)])))+1;
 const ext=Math.max(4,N0-1),s0=Math.min(v3.clientWidth||360,Math.max(200,(v3.clientHeight||600)-230))/(2.1*ext),cell=[1,2,5,10,20,50,100].find(q=>q*s0>=16)||100,N=Math.ceil(N0/cell)*cell;
 for(const[g,col,isH]of[[hG,'sage',1],[fG,'peach',0]]){const pl=put(g,new T3.PlaneGeometry(2*N,2*N),mat(col,.22));const gr=new T3.GridHelper(2*N,2*N/cell,c('line'),c('line'));if(isH)pl.rotation.x=Math.PI/2;else gr.rotation.x=Math.PI/2;g.add(gr);gr.material.transparent=true;planes.push([pl.material,.22],[gr.material,1])}
 bar(root,V(-N,0,0),V(N,0,0),'plum',.05);
 const P=id=>APP.D.p.find(p=>p.id==id),sp=p=>V(p.x,p.z,p.y),hp=p=>V(p.x,0,p.y),fp=p=>V(p.x,p.z,0);
 const views=[[sG,sp,'plum',.07,true],[hG,hp,'h',.045,false],[fG,fp,'f',.045,false]];
 for(const[g,at,col,r,f]of views){
  for(const s of APP.D.s){const q=s.map(i=>at(P(i)));face(g,q,f?'peach':col,f?.85:.2,f);q.forEach((a,i)=>bar(g,a,q[(i+1)%q.length],col,r,f))}
  for(const[a,b]of APP.D.l)bar(g,at(P(a)),at(P(b)),col,r,f);
  for(const p of APP.D.p){ball(g,at(p),col,f?.15:.11,f);const n=p.name.toLowerCase();label(g,f?p.name:g===hG?n:n+"'",at(p),f)}
 }
 if(APP.D.t.length){const t=traces(APP.D);
  for(const l of t.lines){const g=l.kind=='h'?hG:fG,at=l.kind=='h'?hp:fp;bar(g,at(l.at(-N)),at(l.at(N)),l.kind,.03);label(g,l.tag,at(l.at(3)))}
  for(const q of t.pts){const g=q.kind=='h'?hG:fG,at=q.kind=='h'?hp:fp;bar(g,at(q.a),at(q),q.kind,.02);bar(g,at(q.b),at(q),q.kind,.02);ball(g,at(q),q.kind,.17);label(g,q.tag,at(q))}}
 for(const p of APP.D.p){bar(sG,sp(p),hp(p),'soft',.015,true);bar(sG,sp(p),fp(p),'soft',.015,true)}
}
function r3(){
 if(!APP.on3)return;
 const w=v3.clientWidth,h=v3.clientHeight;if(R.domElement.clientWidth!=w||R.domElement.clientHeight!=h)R.setSize(w,h);
 const now=JSON.stringify(APP.D);if(now!=sig){sig=now;build()}
 hG.rotation.x=APP.ft*Math.PI/180;
 const pts=APP.D.p.length?[...APP.D.p,...traces(APP.D).pts]:[{x:0,y:0,z:0}],mid=k_=>(Math.min(0,...pts.map(p=>p[k_]))+Math.max(0,...pts.map(p=>p[k_])))/2,cx=mid('x'),cy=mid('z'),cz=mid('y');
 const rad=Math.max(4,...pts.map(p=>Math.hypot(p.x-cx,p.z-cy,p.y-cz)));
 const u=Math.max(0,Math.min(1,m)),s=lerp(APP.k,Math.min(w,Math.max(200,h-230))/(2.1*rad)*zf,u),tx=lerp((APP.W/2-APP.ox)/APP.k,cx,u),ty=lerp((APP.oy-APP.Hh/2)/APP.k,cy,u),tz=cz*u,a=az*u,e=el*u;
 const dx=px*u,dy=(py-50)*u;Object.assign(cam,{left:(-w/2-dx)/s,right:(w/2-dx)/s,top:(h/2+dy)/s,bottom:(-h/2+dy)/s,near:.1,far:2000});
 cam.position.set(tx+500*Math.sin(a)*Math.cos(e),ty+500*Math.sin(e),tz+500*Math.cos(a)*Math.cos(e));cam.lookAt(tx,ty,tz);cam.updateProjectionMatrix();
 for(const l of labels)l.scale.setScalar(36/s);
 for(const me of bars){const t=Math.max(.8,me.userData.r*46)/s/me.userData.r;me.scale.set(t,1,t)}
 for(const me of balls)me.scale.setScalar(Math.max(3,me.userData.r*46)/s/me.userData.r);
 const o=Math.max(0,1-APP.ft/90);for(const x of fade){x.opacity=x.userData.op*o;x.visible=o>.01}
 for(const[x,op]of planes)x.opacity=op*u;
 R.autoClear=true;R.render(S,cam);
 if(u>.5&&GS){const gs=Math.min(104,w*.3),gy=h-gs-64;GC.position.set(cam.position.x-tx,cam.position.y-ty,cam.position.z-tz).normalize().multiplyScalar(6);GC.lookAt(0,0,0);
  R.autoClear=false;R.setScissorTest(true);R.setViewport(w-gs-8,gy,gs,gs);R.setScissor(w-gs-8,gy,gs,gs);R.clearDepth();R.render(GS,GC);R.setScissorTest(false);R.setViewport(0,0,w,h);R.autoClear=true}
}
const p3=new Map();let t3=0,far=0,multi=false;
const zoom3=z=>zf=Math.max(.3,Math.min(6,zf*z));
function view(a,e){cancelAnimationFrame(anim);vaz=0;const a0=Math.atan2(Math.sin(az),Math.cos(az)),e0=el,t0=performance.now(),z0=zf,x0=px,y0=py;
 const step=now=>{const u=still?1:Math.min(1,Math.max(0,(now-t0)/360)),q=1-Math.pow(1-u,3);az=lerp(a0,a,q);el=lerp(e0,e,q);zf=lerp(z0,1,q);px=lerp(x0,0,q);py=lerp(y0,0,q);r3();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
const VIEWS={iso:[.6,.42],top:[0,1.55],front:[0,0]};
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>view(...VIEWS[b.dataset.v]));
function pick3(e){
 const r=v3.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top,th=APP.ft*Math.PI/180;let best=null,near=24;
 for(const p of APP.D.p)for(const q of [[p.x,p.z,p.y],[p.x,-p.y*Math.sin(th),p.y*Math.cos(th)],[p.x,p.z,0]]){const v=new T3.Vector3(...q).project(cam),d=Math.hypot((v.x+1)/2*r.width-X,(1-v.y)/2*r.height-Y);if(d<near){near=d;best=p}}
 if(best){APP.msg=`${best.name}: فاصلة ${f(best.x)}، بعد ${f(best.y)}، ارتفاع ${f(best.z)}`;say()}
}
v3.onpointerdown=e=>{v3.setPointerCapture(e.pointerId);cancelAnimationFrame(anim);if(!p3.size){far=0;multi=false}else multi=true;p3.set(e.pointerId,[e.clientX,e.clientY]);vaz=0;t3=e.timeStamp;if(leaving){leaving=false;stop();sync();mt=1;b3text();kick()}};
v3.onpointermove=e=>{const old=p3.get(e.pointerId);if(!old)return;const q=[e.clientX,e.clientY],mx=q[0]-old[0],my=q[1]-old[1];far+=Math.abs(mx)+Math.abs(my);
 if(p3.size==2){const o=[...p3].find(([id])=>id!=e.pointerId)[1],d0=Math.hypot(old[0]-o[0],old[1]-o[1]);if(d0>0)zoom3(Math.hypot(q[0]-o[0],q[1]-o[1])/d0);px+=mx/2;py+=my/2;vaz=0}
 else if(e.shiftKey||e.buttons&2){px+=mx;py+=my;vaz=0}
 else{const dt=Math.max(8,e.timeStamp-t3)/1000;az-=mx*.01;el=Math.max(-1.4,Math.min(1.55,el+my*.01));vaz=Math.max(-6,Math.min(6,-mx*.01/dt))}
 t3=e.timeStamp;p3.set(e.pointerId,q);r3()};
v3.onpointerup=v3.onpointercancel=e=>{if(!p3.delete(e.pointerId)||p3.size)return;if(e.timeStamp-t3>80||multi)vaz=0;if(far<8&&!multi&&e.type=='pointerup'){vaz=0;pick3(e)}if(vaz)kick()};
v3.addEventListener('wheel',e=>{e.preventDefault();zoom3(Math.exp(-e.deltaY*.0015));r3()},{passive:false});
v3.oncontextmenu=e=>e.preventDefault();v3.ondblclick=()=>view(...VIEWS.iso);
addEventListener('resize',r3);

function toggle3d(){if(!APP.on3)open3d();else if(leaving){leaving=false;mt=1;b3text();fold(0);kick()}}
function back2d(){if(APP.on3&&!leaving){cancelAnimationFrame(anim);px=py=0;close3d()}}
const home=()=>view(...VIEWS.iso);
return{r3,toggle3d,back2d,home};
}
