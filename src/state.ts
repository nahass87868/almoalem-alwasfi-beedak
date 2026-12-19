// © 2026 احمد النحاس (Ahmad Nahass). جميع الحقوق محفوظة. All rights reserved.
export interface Point{id:number;name:string;x:number;y:number;z:number}
export interface Drawing{p:Point[];l:number[][];s:number[][];n:number;t:string[]}
const KEY='wasfi-board'
export const empty=():Drawing=>({p:[],l:[],s:[],n:0,t:[]})
/** يشيل اللي ما بينفع من البيانات المحفوظة (نقاط ناقصة، خطوط لنقاط محذوفة) حتى ما يتعطّل التطبيق. */
export function clean(d:any):Drawing{
 const arr=(v:any):any[]=>Array.isArray(v)?v:[]
 const p:Point[]=arr(d?.p).filter(q=>q&&[q.id,q.x,q.y,q.z].every(Number.isFinite)).map(q=>({id:q.id,name:String(q.name??'?'),x:q.x,y:q.y,z:q.z}))
 const ids=new Set(p.map(q=>q.id)),ok=(a:any)=>Array.isArray(a)&&a.every(i=>ids.has(i))
 const l=arr(d?.l).filter(a=>ok(a)&&a.length==2),s=arr(d?.s).filter(a=>ok(a)&&a.length>2)
 const keys=new Set([...l,...s].map(a=>a.join('-')))
 return{p,l,s,n:Math.max(Number.isFinite(d?.n)?d.n:0,...p.map(q=>q.id+1)),t:arr(d?.t).filter(k=>keys.has(k))}
}
export function load():Drawing{try{const d=JSON.parse(localStorage.getItem(KEY)??'null');if(d&&Array.isArray(d.p))return clean(d)}catch{}return empty()}
export function save(d:Drawing):void{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}}
