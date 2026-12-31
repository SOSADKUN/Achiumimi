import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveTurn,botAction} from '../src/tinyparty/game.ts';
const fighter=(id,hp=3,charges=0)=>({id,name:String(id),character:'muaji',hp,charges});
test('only successful charges show an energy gain',()=>{
 const result=resolveTurn([fighter(0,3,4),fighter(1,3,5)],{});
 assert.deepEqual(result.gained,[0]);
 assert.deepEqual(result.fighters.map(p=>p.charges),[5,5]);
});
test('one block stops two matching shots but lets an ultimate through',()=>{
 const result=resolveTurn([fighter(0),fighter(1,3,4),fighter(2,3,4),fighter(3,3,5)],{
  0:{type:'block',level:4},1:{type:'attack',level:4,target:0},
  2:{type:'attack',level:4,target:0},3:{type:'attack',level:5,target:0}
 });
 assert.deepEqual(result.blocked,[1,2]);
 assert.equal(result.damage[0],1);
 assert.equal(result.fighters[0].hp,2);
});
test('matching block prevents every matching attack and consumes attack charges',()=>{const r=resolveTurn([fighter(0,3,2),fighter(1,3,1),fighter(2)],{0:{type:'attack',level:2,target:2},1:{type:'attack',level:1,target:2},2:{type:'block',level:1}});assert.equal(r.fighters[2].hp,2);assert.equal(r.fighters[0].charges,0);assert.equal(r.fighters[1].charges,0)});
test('ultimate cannot be blocked and all attacks resolve simultaneously',()=>{const r=resolveTurn([fighter(0,1,5),fighter(1,1,1),fighter(2,3)],{0:{type:'attack',level:5,target:1},1:{type:'attack',level:1,target:0},2:{type:'block',level:4}});assert.equal(r.fighters[0].hp,0);assert.equal(r.fighters[1].hp,0);assert.equal(r.winner.id,2)});
test('simultaneous elimination triggers sudden death replay',()=>{const r=resolveTurn([fighter(0,1,1),fighter(1,1,1)],{0:{type:'attack',level:1,target:1},1:{type:'attack',level:1,target:0}});assert.equal(r.suddenDeath,true);assert.deepEqual(r.fighters.map(p=>p.hp),[1,1]);assert.equal(r.winner,null)});
test('invalid and missing actions charge, capped at five',()=>{const r=resolveTurn([fighter(0,3,0),fighter(1,3,5)],{0:{type:'attack',level:4,target:1}});assert.deepEqual(r.fighters.map(p=>p.charges),[1,5])});
test('bot attacks living opponents only',()=>{const action=botAction(fighter(0,3,2),[fighter(0,3,2),fighter(1,0),fighter(2)],()=>0);assert.deepEqual(action,{type:'attack',level:1,target:2})});
