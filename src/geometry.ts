// © 2026 احمد النحاس (Ahmad Nahass). جميع الحقوق محفوظة. All rights reserved.
import type {Drawing,Point} from './state.ts'
export const f=(v:number)=>'\u2066'+(+v.toFixed(2))+'\u2069'
export const same=(a:number[],b:number[])=>a.length==b.length&&a.every(v=>b.includes(v))
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function normal(q:Point[]):number[]|null{const n=[0,0,0];q.forEach((a,i)=>{const b=q[(i+1)%q.length];n[0]+=(a.y-b.y)*(a.z+b.z);n[1]+=(a.z-b.z)*(a.x+b.x);n[2]+=(a.x-b.x)*(a.y+b.y)});const L=Math.hypot(...n);return L>1e-9&&q.every(p=>Math.abs(n[0]*(p.x-q[0].x)+n[1]*(p.y-q[0].y)+n[2]*(p.z-q[0].z))/L<1e-6)?n.map(v=>v/L):null}
export interface TracePoint{tag:string;kind:'h'|'f';a:Point;b:Point;x:number;y:number;z:number}
export interface TraceLine{kind:'h'|'f';tag:string;at:(t:number)=>{x:number;y:number;z:number}}
export function traces(D:Drawing){
 const P=(i:number)=>D.p.find(p=>p.id==i)!,pts:TracePoint[]=[],lines:TraceLine[]=[],notes:string[]=[],on=(x:number[])=>D.t.includes(x.join('-'));
 for(const[i,j]of D.l.filter(on)){const a=P(i),b=P(j),nm=a.name+b.name;
  for(const[ax,tag,word,kind]of[['z','h','أفقي','h'],['y',"v'",'جبهي','f']] as const){
   if(a[ax]===b[ax]){notes.push(nm+(a[ax]?': ما إلو أثر '+word:': واقع على المستوي ال'+word));continue}
   const u=a[ax]/(a[ax]-b[ax]),q:TracePoint={tag,kind,a,b,x:a.x+u*(b.x-a.x),y:a.y+u*(b.y-a.y),z:a.z+u*(b.z-a.z)};pts.push(q);
   notes.push(`${nm} أثر ${word} (${f(q.x)}، ${f(q.y)}، ${f(q.z)})`)}}
 for(const s of D.s.filter(on)){const q=s.map(P),n=normal(q),nm=q.map(p=>p.name).join('');
  if(!n){notes.push(nm+': مو مستوي (أو متقاطع)، ما إلو أثر');continue}
  const[A,B,C]=n,d=A*q[0].x+B*q[0].y+C*q[0].z;
  for(const[M,kind,tag,word]of[[B,'h','αh','الأفقي'],[C,'f',"αv'",'الجبهي']] as const){
   const L=A*A+M*M;if(L<1e-9){notes.push(nm+' موازي أو منطبق على المستوي '+word);continue}
   const len=Math.sqrt(L),x0=A*d/L,w0=M*d/L;
   lines.push({kind,tag,at:t=>{const u=t/len;return{x:x0-M*u,y:kind=='h'?w0+A*u:0,z:kind=='f'?w0+A*u:0}}})}
  if(Math.abs(A)>1e-9)notes.push(`${nm}: الأثرين بيلتقوا على خط الأرض عند x = ${f(d/A)}`);
  else if(Math.abs(d)<1e-9)notes.push(nm+': بيمر بخط الأرض، فالأثرين منطبقين عليه');
  else notes.push(nm+': الأثرين موازيين لخط الأرض'+(Math.abs(B)>1e-9?'، الأفقي على بعد '+f(d/B):'')+(Math.abs(C)>1e-9?'، والجبهي على ارتفاع '+f(d/C):''));
 }
 return{pts,lines,notes};
}
export function shapeInfo(D:Drawing,ids:number[]):string{
 const q=ids.map(i=>D.p.find(p=>p.id==i)!),n=[0,0,0];let per=0,plan=0;
 q.forEach((a,i)=>{const b=q[(i+1)%q.length];n[0]+=a.y*b.z-a.z*b.y;n[1]+=a.z*b.x-a.x*b.z;n[2]+=a.x*b.y-a.y*b.x;per+=dist(a,b);plan+=a.x*b.y-a.y*b.x});
 const L=Math.hypot(...n),o=q[0];
 if(L<1e-9)return 'الرؤوس على استقامة وحدة أو الشكل متقاطع، جرّب ترتيب تاني.';
 const flat=q.every(p=>Math.abs(n[0]*(p.x-o.x)+n[1]*(p.y-o.y)+n[2]*(p.z-o.z))/L<1e-6);
 return flat?`المحيط الحقيقي ${f(per)}. المساحة الحقيقية ${f(L/2)}، ومساحة المسقط الأفقي ${f(Math.abs(plan)/2)} (للشكل غير المتقاطع).`:`المحيط ${f(per)}. الرؤوس مو بمستوي واحد، فما إله مساحة مستوية.`;
}
