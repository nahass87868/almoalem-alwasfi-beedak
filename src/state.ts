// © 2026 احمد النحاس (Ahmad Nahass). جميع الحقوق محفوظة. All rights reserved.
export interface Point{id:number;name:string;x:number;y:number;z:number}
export interface Drawing{p:Point[];l:number[][];s:number[][];n:number;t:string[]}
const KEY='wasfi-board'
export const empty=():Drawing=>({p:[],l:[],s:[],n:0,t:[]})
export function load():Drawing{try{const d=JSON.parse(localStorage.getItem(KEY)??'null');if(d&&Array.isArray(d.p))return{...empty(),...d}}catch{}return empty()}
export function save(d:Drawing):void{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}}
