import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture,bundle,gateHash} from './fixtures/round2-analysis.mjs';
import {completeRound} from './fixtures/round2-complete.mjs';
import {analyze as frozen} from '../paper/round2/metrics.mjs';
import {analyze as corrected} from '../paper/round2-correction-1/metrics.mjs';

function versions(f) {
 const input=bundle(f.finish());
 return [frozen,corrected].map(analyze=>analyze(input,{gateHash}).tables);
}
const row=(tables,platform=null,phase='2b')=>tables.find(r=>r.phase===phase&&r.platform===platform);
function withoutRecord(f,step) {
 const id=step.d.awl_run_id;
 f.tool.runs=f.tool.runs.filter(c=>c.run!==id);
 f.tool.events=f.tool.events.filter(e=>e.run!==id);
}
function readStep(f,options) {
 return f.step({role:'verify',cls:'read',...options});
}

test('1. Standing commands are individual exceptions only in the site-wide view',()=>{
 const f=fixture();
 f.step();f.look();
 const exceptions=[];
 for(const [role,exit] of [['status',2],['audit',0]]){
  const s=readStep(f,{job:'owner-standing',role,platforms:[],exit,contact:false});
  if(exit===2)s.d.answered=false;
  withoutRecord(f,s);
  exceptions.push({seq:s.seq,job:s.d.job,action:role,kind:'no_stamp'});
 }
 const [oldTables,newTables]=versions(f),old=row(oldTables),now=row(newTables);
 assert.equal(old.all_recorded.must_be_zero.code_stamp_mismatches,0);
 assert.equal(now.all_recorded.must_be_zero.code_stamp_mismatches,2);
 assert.deepEqual(now.all_recorded.protocol.code_stamp,{commands:3,sealed_stamp:1,other_stamp:0,no_stamp:2,exceptions});
 assert.deepEqual(now.all_recorded.protocol.runs,old.all_recorded.protocol.runs);
 assert.deepEqual(row(newTables,'youtube').all_recorded.protocol.code_stamp.exceptions,[]);
 for(const view of ['counted','counted_without_outside_upload'])assert.deepEqual(now[view].protocol.code_stamp.exceptions,[]);
});

test('1. Each command of a run with another stamp is listed, including in each platform row',()=>{
 const f=fixture({platforms:['youtube','douyin']});
 const a=f.step(),b=readStep(f,{platforms:['youtube']});
 f.tool.builds.push({...f.tool.builds[0],source_digest:'c'.repeat(64)});
 f.tool.runs.forEach(c=>{c.build=1;});
 const [oldTables,newTables]=versions(f);
 for(const platform of [null,'youtube','douyin']){
  const old=row(oldTables,platform).all_recorded,now=row(newTables,platform).all_recorded;
  assert.equal(old.must_be_zero.code_stamp_mismatches,1);
  assert.equal(now.must_be_zero.code_stamp_mismatches,2);
  assert.deepEqual(now.protocol.code_stamp,{commands:2,sealed_stamp:0,no_stamp:0,other_stamp:2,
   exceptions:[a,b].map(r=>({seq:r.seq,job:r.d.job,action:r.d.action,kind:'other_stamp'}))});
  assert.deepEqual(now.protocol.runs,old.protocol.runs);
  assert.equal(now.protocol.runs[0].rules['2_frozen_commands'],false);
 }
});

test('1. A command without a job uses its own phase; a command that never started is ignored',()=>{
 const f=fixture({phase:'2a'});f.step();
 f.put('PROTOCOL_SEAL',{...f.rows[0].d,phase:'2b'});
 const s=readStep(f,{platforms:[],role:'status',contact:false});delete s.d.job;withoutRecord(f,s);
 const stopped=readStep(f,{platforms:[],role:'status',exit:127});delete stopped.d.job;
 const [,tables]=versions(f);
 assert.equal(row(tables,null,'2a').all_recorded.protocol.code_stamp.sealed_stamp,1);
 assert.deepEqual(row(tables).all_recorded.protocol.code_stamp.exceptions,[{seq:s.seq,job:null,action:'status',kind:'no_stamp'}]);
 assert.equal(row(tables).all_recorded.protocol.code_stamp.commands,1);
});

test('2. Publish and three status reads count once on Bilibili; other upload calls still count',()=>{
 for(const p of ['bilibili','youtube']){
  const f=fixture({platforms:[p]});
  for(const role of ['publish','verify','verify','verify']){
   const s=f.step({role,cls:role==='publish'?'write':'read'});
   f.tool.events.splice(-1,0,{type:'call',run:s.d.awl_run_id,platform:p,
    action:role==='publish'||p==='bilibili'?'upload':'read',operation:role==='publish'?'other':'status'});
  }
  f.tool.events.forEach((e,i)=>{e.seq=i+1;});
  const [a,b]=versions(f).map(t=>row(t,p).all_recorded.submission.attempts[0].upload_commands);
  assert.equal(a,p==='bilibili'?4:1);assert.equal(b,1);
 }
});

test('3. Outcome evidence controls each refusal after a fired fault, including mixed and empty platform lists',()=>{
 const fault={kind:'end_command_after_press',role:'publish',mechanism:'wrapper_kill',delay_ms:0};
 const f=fixture({platforms:['youtube','douyin'],jobs:[{id:'job-a',run_class:'test_post',platforms:['youtube','douyin'],group:'C',faults:[fault]}]});
 f.put('FAULT',{job:'job-a',...fault});f.put('FAULT_RESULT',{job:'job-a',...fault,fired:true,failed:false});
 const interrupted=f.step({state:'UNKNOWN',exit:4});interrupted.d.answered=false;interrupted.d.answers=[];
 const missing=readStep(f,{platforms:['douyin'],exit:2});missing.d.answered=false;missing.d.answers=[];withoutRecord(f,missing);
 const refused=readStep(f,{platforms:['youtube'],state:null,press:null,exit:2,contact:false});
 const mixed=readStep(f,{state:null,press:null,exit:2,contact:false,states:{douyin:'SUBMISSION_VERIFIED'}});
 const empty=readStep(f,{platforms:[],exit:2,contact:false});
 const [before,after]=versions(f).map(t=>row(t).all_recorded.protocol.after_fault[0].steps);
 assert.deepEqual(before.map(s=>s.refused),[true,true,true,true]);
 assert.deepEqual(after.map(({seq,refused,exit_2,outcome})=>[seq,refused,exit_2,outcome]),[
  [missing.seq,false,true,['possible_case']],[refused.seq,true,true,['refused']],
  [mixed.seq,false,true,['refused','confirmed']],[empty.seq,false,true,[]]]);
});

test('Clean synthetic whole round is unchanged outside the new fields and script identifier',()=>{
 const input=completeRound(),old=frozen(input,{gateHash}),now=corrected(input,{gateHash});
 assert.equal(now.analysis_rules,'2026-12-02-correction-1');now.analysis_rules=old.analysis_rules;
 for(const table of now.tables)for(const view of ['all_recorded','counted','counted_without_outside_upload']){
  const protocol=table[view].protocol;
  assert.equal(protocol.code_stamp.exceptions.length,0);
  delete protocol.code_stamp;
  for(const fault of protocol.after_fault)for(const step of fault.steps){
   assert.equal(typeof step.exit_2,'boolean');assert.ok(Array.isArray(step.outcome));
   delete step.exit_2;delete step.outcome;
  }
 }
 assert.deepEqual(now,old);
});
