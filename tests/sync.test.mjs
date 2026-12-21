import {test} from "node:test";
import assert from "node:assert/strict";
import {deck} from "../lib/desire-model.mjs";
import {applyChanges,validChanges} from "../lib/profile-sync.mjs";

const [a,b,c]=deck([]).cards.map(question=>({question,choice:"a"}));
const add=(...rows)=>({type:"add",rows});
test("guest import and repeated device saves retain the first answer to shared questions",()=>{
  const changes=[add({...a,choice:"b"},b)];
  assert.ok(validChanges(changes));
  const first=applyChanges([a],changes);
  assert.deepEqual(first,[a,b]);
  assert.deepEqual(applyChanges(first,changes),first);
});
test("undo and reset retain unrelated choices added on a second device",()=>{
  const undo={type:"undo",id:b.question.id,choice:"a"};
  const reset={type:"reset",ids:[a.question.id,b.question.id]};
  assert.deepEqual(applyChanges([a,b,c],[undo]),[a,c]);
  assert.deepEqual(applyChanges([a,b,c],[reset]),[c]);
  assert.ok(validChanges([undo,reset]));
});
test("reject malformed, unknown or oversize changes",()=>{
  for(const bad of [null,[],[{}],[add({...a,choice:'bad'})],[add({question:{},choice:"a"})],[add(...Array(1001).fill(a))]]){
    assert.equal(validChanges(bad),false);
  }
});
