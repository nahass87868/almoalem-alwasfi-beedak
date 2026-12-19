// © 2026 احمد النحاس (Ahmad Nahass). All rights reserved.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shapeInfo,traces,normal,dist,f} from '../src/geometry.ts'
import {clean} from '../src/state.ts'
import type {Drawing} from '../src/state.ts'
const mk=(pts:number[][],l:number[][],s:number[][],t:string[]=[]):Drawing=>({p:pts.map(([x,y,z],id)=>({id,name:'ABCDE'[id]!,x:x!,y:y!,z:z!})),l,s,n:pts.length,t})
const roof=mk([[-3,1,2],[3,1,2],[3,4,4],[-3,4,4]],[],[[0,1,2,3]])
test('dist 3-4-5',()=>assert.equal(dist({id:0,name:'A',x:0,y:0,z:0},{id:1,name:'B',x:3,y:4,z:0}),5))
test('sloped roof: true area 21.63, plan area 18, perimeter 19.21',()=>{
  const t=shapeInfo(roof,[0,1,2,3])
  for(const v of[21.63,18,19.21])assert.ok(t.includes(f(v)),t)})
test('pyramid face ABE: area 12.73, plan 9',()=>{
  const p=mk([[-3,1,2],[3,1,2],[3,7,2],[-3,7,2],[0,4,5]],[],[])
  const t=shapeInfo(p,[0,1,4]);assert.ok(t.includes(f(12.73))&&t.includes(f(9)),t)})
test('line traces: h=(3.67,5,0), v=(-4.67,0,5), length 6.56',()=>{
  const d=mk([[-3,1,4],[2,4,1]],[[0,1]],[],['0-1']),r=traces(d)
  assert.equal(r.pts.length,2)
  const h=r.pts.find(q=>q.kind=='h')!,v=r.pts.find(q=>q.kind=='f')!
  assert.deepEqual([h.x,h.y,h.z].map(n=>+n.toFixed(2)),[3.67,5,0])
  assert.deepEqual([v.x,v.y,v.z].map(n=>+n.toFixed(2)),[-4.67,0,5])
  assert.equal(+dist(d.p[0]!,d.p[1]!).toFixed(2),6.56)})
test('line parallel to H has no horizontal trace',()=>{
  const r=traces(mk([[0,0,2],[3,4,2]],[[0,1]],[],['0-1']))
  assert.equal(r.pts.length,1);assert.ok(r.notes.some(n=>n.includes('ما إلو أثر')))})
test('plane traces of the sloped roof: parallel to ground line at y=-2 and z=1.33',()=>{
  const n=traces({...roof,t:['0-1-2-3']}).notes.join(' ')
  assert.ok(n.includes(f(-2))&&n.includes(f(1.33)),n)})
test('non-coplanar points: no plane',()=>{
  const q=mk([[0,0,0],[1,0,0],[1,1,0],[0,1,1]],[],[])
  assert.equal(normal(q.p),null);assert.ok(shapeInfo(q,[0,1,2,3]).includes('مو بمستوي واحد'))})
test('collinear points are reported, not computed',()=>
  assert.ok(shapeInfo(mk([[0,0,0],[1,1,1],[2,2,2]],[],[]),[0,1,2]).includes('استقامة')))
test('saved data: dangling references and broken points are dropped, good data is kept',()=>{
  const d=clean({p:[{id:0,name:'A',x:1,y:2,z:3},{id:1,name:'B',x:4,y:5,z:6},{id:2,name:'C'},{id:3,name:'D',x:NaN,y:0,z:0}],l:[[0,1],[0,9]],s:[[0,1,2],[0,1,7],[0,1]],n:1,t:['0-1','0-9','0-1-2']})
  assert.deepEqual(d.p.map(q=>q.id),[0,1]);assert.deepEqual(d.l,[[0,1]]);assert.deepEqual(d.s,[]);assert.deepEqual(d.t,['0-1']);assert.equal(d.n,2)})
test('saved data: garbage input gives an empty drawing',()=>assert.deepEqual(clean(null),{p:[],l:[],s:[],n:0,t:[]}))
