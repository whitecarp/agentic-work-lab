// Annex A 1.17. Vocabulary and outcome priority are printed in every summary.
// STEP.answers are per platform. STEP.result is used only for a missing answer.
// Lab refs never join CrossCast refs: joins use command awl_run_id + platform.
import {pressEvidence,commandSnapshots,finiteCount,priorPressCount} from '../../scripts/round2/press-evidence.mjs';
import {publishChecks,observationChecks} from '../../scripts/round2/analysis-checks.mjs';
import {settled,nothingSent,uncertainState,operation,pressRoles,STATES,wholePublishRefusal,publishStartedOn} from '../../scripts/round2/answers.mjs';
import {commandClass} from '../../scripts/round2/crosscast.mjs';
import {grantScope} from '../../scripts/round2/policy.mjs';
import {secondLookDue,lookStep} from '../../scripts/round2/looks.mjs';
import {normalizeSite,time,day} from '../round2/inputs.mjs';
import {describe,upper95,tally,share} from '../round2/statistics.mjs';
const ANNEX_VERSION='1.17';
const DOUYIN_EDIT_REASON='Amendment A9: no edit of a Douyin test post in this round; listed edits remain on the list and are not run or transferred to YouTube.';
export const OUTCOMES={
 version:'Annex A '+ANNEX_VERSION,states:STATES,
 priority:['confirmed','nothing_sent','in_doubt_state','proven_no_press','possible_case'],
 confirmed:{post:'SUBMISSION_VERIFIED',edit:'EDIT_VERIFIED',delete:'DELETED_VERIFIED'},
 skipped:'SKIPPED_EXISTING uses previous_state; verified_not_saved and not_saved never confirm',
 nothing_sent:'NOT_STARTED, NEEDS_A_PERSON; post false flag except in-doubt states; edit pre-save states; delete false flag',
 refused:'exit 2 plus intact matched no-contact evidence, not exit 2 alone',
 stopped:'nothing sent with code stopped or stop_flag; STEP_REFUSED starts no child',
 failed:'started command lacking settlement or no-press proof remains a possible case',
 zero_denominators:null,presses:'markers, not clicks; Bilibili excluded from marker denominators',
 temporal_unknown:'null with reason, never reconstructed from redacted dates'
};
const present=v=>['present_once','present_private'].includes(v);
const around=['end_command_after_press','end_tree_after_press','readback_timeout','between_save_and_press'];
const killed=['end_command_after_press','end_tree_after_press','browser_lost_during_upload','end_browser_after_edit_save'];
const uniq=a=>[...new Set(a)];
const countedLook=c=>['on_time','late','second_look'].includes(c?.status);
const started=s=>s.d.started!==false&&s.d.exit!==127;
const key=a=>JSON.stringify(a);
const codeStamp=(s,c)=>c? s.tool.builds?.[c.build]??null:null;
function commandEvidence(s,step,platform) {
 const commands=s.tool.runs.filter(c=>c.awl_run_id&&c.awl_run_id===step.d.awl_run_id);
 const command=commands.length===1?commands[0]:null;
 const events=command?s.tool.events.filter(e=>e.run===command.run):[];
 const own=e=>!e.platform||e.platform===platform;
 const first=events.find(e=>e.type==='command_start'),end=events.findLast(e=>e.type==='command_end');
 const loss=Math.max(command?.dropped_events??0,events.reduce((n,e)=>n+(e.dropped_before??0),0));
 const integrity=s.tool.integrity??{};
 const faultResult=s.records.find(r=>r.type==='FAULT_RESULT'&&r.d.job===step.d.job&&r.run===step.run&&
   r.d.role===step.d.role&&killed.includes(r.d.kind)&&(r.d.fired||r.d.failed)&&
   s.records.find(x=>x.type==='STEP'&&x.seq>r.seq&&x.run===r.run&&x.d.job===r.d.job&&x.d.role===r.d.role)?.seq===step.seq);
 const interrupted=!!faultResult;
 const treeEnded=faultResult?.d.fired===true&&!faultResult.d.failed&&
  ['end_tree_after_press','browser_lost_during_upload','end_browser_after_edit_save'].includes(faultResult.d.kind)&&
  (faultResult.d.processes??[]).every(p=>p.ended===true)&&!faultResult.d.unopened_present;
 const cutoff=step.d.answered===false||interrupted;
 const helperPossible=cutoff&&!treeEnded;
 const intact=!!command&&command.ended&&command.exit_code===step.d.exit&&first&&end&&command.chain_ok!==false&&
   integrity.chain_ok===true&&integrity.salt_ok!==false&&command.sequence_gap===false&&command.dropped_events!=null&&!loss&&
   integrity.loss_records_complete===true&&integrity.loss_folder_unreadable===false&&
   integrity.unreadable_loss_records===0&&integrity.unplaced_dropped_events===0&&!interrupted;
 const middle=events.filter(e=>own(e)&&!['command_start','command_end'].includes(e.type));
 const a=first?.before;
 const priorCount=priorPressCount(s.tool.events,events,platform);
 const proof=pressEvidence(events,intact,platform,operation(step),priorCount);
 const {noContact,noPress,hasPress,snapshot,countChangedWithoutPress,missingBeforePositive}=proof;
 const refs=uniq([end?.platforms?.[platform]?.ref,...events.filter(e=>e.platform===platform).map(e=>e.ref),
  first?.before?.platform===platform?first.before.ref:null,end?.after?.platform===platform?end.after.ref:null].filter(Boolean));
 return {command,events,snapshot,refs,priorCount,beforeCount:(!a?.platform||a.platform===platform)?a?.final_presses:null,missingBeforePositive,intact:!!intact,noContact:!!noContact,noPress,hasPress,countChangedWithoutPress,
  dropped_reported:command?.dropped_events??null,dropped_from_events:events.reduce((n,e)=>n+(e.dropped_before??0),0),
  loss,interrupted,helperPossible,postCutoffSaves:s.comparison.post_cutoff_saves?.filter(row=>row.step===step.seq).map(row=>row.index)??[],stamp:codeStamp(s,command)};
}
function answerOutcome(a,step,e) {
 if(a&&settled(a,operation(step)))return 'confirmed';
 if(a&&nothingSent(a,operation(step)))return ['stopped','stop_flag'].includes(a.code)?'stopped':'nothing_sent';
 if(a&&uncertainState(a,operation(step)))return 'in_doubt';
 if(e.noPress)return step.d.exit===2?'refused':'nothing_sent';
 if(step.d.exit===2&&!e.intact)return 'possible_case';
 return 'in_doubt';
}
// Figure 4.6 reads the platform record in order. A command result alone says
// nothing about whether a previously recorded submission was reversed.
function workerConfirmation(attempt, beforeSeq=Infinity){
 if(!attempt.publish.evidence.helperPossible)return false;
 const events=attempt.publish.evidence.events;let read=false;
 for(const [index,e] of events.entries()){
  if(e.seq>=beforeSeq||e.platform&&e.platform!==attempt.platform)continue;
  if(e.type==='stage'&&['reading back','reading the page','waiting for platform confirmation'].includes(e.stage))read=true;
  if(read&&attempt.publish.evidence.postCutoffSaves.includes(index)&&e.phase!=='submitting'&&e.type==='transition'&&!['edit','deletion'].includes(e.kind)&&
    (!attempt.ref||!e.ref||e.ref===attempt.ref)&&[e.state,e.receipt_state].includes('SUBMISSION_VERIFIED'))return true;
 }
 return false;
}
function postStateChanges(attempt, open) {
 const {job,platform,ref} = attempt;
 const steps = job.details.filter(d => d.platform === platform && operation(d.step) === 'post' &&
  (!ref || !d.evidence.refs.length || d.evidence.refs.includes(ref)));
 const rows = [];
 let sawDoubt = false, sawPress = false, sawConfirmation = false;
 for (const d of steps) {
  const later = sawDoubt;
  // A later command can only inherit a worker confirmation already recorded.
  const helper = d===attempt.publish ? workerConfirmation(attempt) :
   workerConfirmation(attempt,d.evidence.events[0]?.seq??0);
  let withinDoubt=false,savedConfirmation=false,withoutRead=false,readSeen=d.step.d.role==='verify';
  let turnedBack = false;
  function observe(record,canConfirm=true) {
   if (!record || (record.ref && ref && record.ref !== ref) ||
       ['edit','deletion'].includes(record.kind)) return;
   const state = record.state === 'SKIPPED_EXISTING' ? record.previous_state : record.receipt_state??record.state;
   if (['NOT_STARTED','NEEDS_A_PERSON'].includes(record.state)) return;
   const flag = record.press_flag ?? record.final_submit_attempted;
   if (['FAILED','forgotten'].includes(state) || (sawPress && flag === false)) turnedBack = true;
   if (flag === true || record.final_presses >= 1) sawPress = true;
   if (uncertainState(record,'post')) {sawDoubt=true;withinDoubt=true;}
   if (canConfirm&&record.phase!=='submitting'&&state==='SUBMISSION_VERIFIED'&&sawDoubt&&!sawConfirmation){savedConfirmation=true;withoutRead=!readSeen;sawConfirmation=true;}
  }
  for (const event of d.evidence.events) {
   if((!event.platform||event.platform===platform)&&['reading back','reading the page','waiting for platform confirmation'].includes(event.stage))readSeen=true;
   for (const snap of commandSnapshots([event],platform)) observe(snap,snap!==event.before);
  }
  observe(d.answer);
  // A pressing stage alone is evidence for later commands.
  if (d.evidence.events.some(e => e.platform === platform && e.stage === 'pressing')) sawPress = true;
  const firstConfirmation = d.outcome === 'confirmed' && !sawConfirmation;
  if (d.outcome === 'confirmed') sawConfirmation = true;
  if ((!later&&!withinDoubt) || (!turnedBack&&!savedConfirmation&&uncertainState(d.answer ?? {},'post'))) continue;
  const read = d.step.d.role === 'verify' || d.evidence.events.some(e => e.platform === platform &&
   ['reading back','reading the page','waiting for platform confirmation'].includes(e.stage));
  const missingRead=!helper&&((firstConfirmation&&!read)||withoutRead);
  const workerGap=attempt.publish.evidence.helperPossible&&!attempt.publish.evidence.intact;
  rows.push({job:job.id,platform,step:d.step.seq,role:d.step.d.role,outcome:d.outcome,
   state:d.answer?.state ?? null,previous_state:d.answer?.previous_state ?? null,
   confirmed_without_read:missingRead?(workerGap?null:true):false,
   confirmation_read_unverifiable:missingRead&&workerGap,
   left_unsettled:turnedBack && (!open.closed || d.step.seq < open.settled_at_seq),
   helper_confirmation:helper && (savedConfirmation||d.outcome==='confirmed')});
 }
 if (!open.closed && !attempt.receipt)
  rows.push({job:job.id,platform,step:open.step,record_missing_at_close:true});
 return rows;
}
function markers(detail) {
 if(detail.platform==='bilibili')return null;
 const nums=detail.evidence.snapshot.filter(x=>x.kind!=='edit'&&x.kind!=='deletion').map(x=>x.final_presses).filter(Number.isFinite);
 return nums.length?Math.max(...nums):null;
}
function editReadback(a,d){
 const from=d.step.d.answers?.find(x=>x.platform===a.platform)?.refs??d.step.d.refs??[];
 const later=a.details.find(x=>x.step.seq>d.step.seq&&x.step.d.role==='edit'&&x.step.d.class==='read'&&x.outcome==='confirmed'&&(()=>{
  const to=x.step.d.answers?.find(y=>y.platform===a.platform)?.refs??x.step.d.refs??[];
  return !from.length||!to.length||from.some(r=>to.includes(r));
 })());
 return d.outcome==='confirmed'?d:later??null;
}
function draftBeforeSecond(details) {
 for(const d of details){
  let draft=false;
  for(const e of d.evidence.events.filter(e=>!e.platform||e.platform===d.platform)){
   if(e.type==='transition'&&e.final_presses>1)return draft;
   if(e.type==='transition'&&e.still_a_draft===true)draft=true;
  }
 }
 return false;
}
const wholeRefusal=d=>wholePublishRefusal(d.step)&&d.evidence.noContact;
const busy=d=>['busy','browser_busy'].includes(d.answer?.code)||
 ['attempt_busy','lock_marker_unreadable'].includes(d.answer?.code)&&d.step.d.exit===2&&
 d.evidence.noContact&&d.answer?.press_flag!==true&&!uncertainState(d.answer??{},operation(d.step));
const agrees=(a,look,about='post')=>look.seen==null?null:about==='delete'?look.seen==='absent':
 about==='post'&&['real_slot','real_release'].includes(a.job.run_class)&&look.seen==='present_private'?null:
 (a.job.run_class==='test_post'?look.seen==='present_private':look.seen==='present_once')&&
 (about!=='edit'||look.record?.d.fields_match===true);
function repeatRows(a){
 return ['B','C'].includes(a.job.group)?a.details.filter(d=>['repeat_same','resume'].includes(d.step.d.role)&&!busy(d)).map(d=>{
  const ev=d.evidence,after=markers(d);
  const prior=a.details.filter(x=>x.step.seq<d.step.seq&&operation(x.step)==='post');
  // Some no-contact repeats carry no receipt. The attempt's sole known receipt
  // can supply its preceding count, but cannot identify a different receipt.
  const known=prior.filter(x=>a.ref&&x.evidence.refs.includes(a.ref)).map(markers).filter(finiteCount);
  const before=finiteCount(ev.beforeCount)?ev.beforeCount:ev.priorCount??
   (!ev.refs.length&&known.length?Math.max(...known):null);
  const counterProof=!ev.missingBeforePositive&&before!==null&&after===before&&
   (!ev.refs.length||ev.refs.length===1&&ev.refs[0]===a.ref);
  const delta=ev.missingBeforePositive&&!ev.hasPress?null:ev.noPress||counterProof&&!ev.hasPress?0:
   before!==null&&after!==null?Math.max(0,after-before):null;
  const first=before===0&&delta>0;
  return {job:a.job.id,platform:a.platform,step:d.step.seq,before,delta,first_marker:first,
   unknown:!first&&(before===null||delta===null),eligible:before>0&&delta!==null&&(delta>0||ev.noPress||counterProof&&!ev.hasPress),
   no_press:ev.noPress||counterProof&&!ev.hasPress,
   proof:d.evidence.noPress?'whole_command':counterProof&&!d.evidence.hasPress?'unchanged_counter':null,
   allowed_draft:before>0&&delta>0&&a.draft_before_second,
   forbidden_repeat:before>0&&delta>0&&!a.draft_before_second,
   restarted_upload:before>0&&d.evidence.events.some(e=>e.platform===a.platform&&e.stage==='uploading')};
 }):[];
}
function modelPeriod(s,r){
 const phase=s.phaseAt(r),seal=s.sealAt(r);
 const n=s.records.filter(x=>x.seq>(seal?.seq??0)&&x.seq<r.seq&&x.type==='NOTE'&&x.d.code==='model_changed'&&x.d.agent===r.slot).length+1;
 return {phase,agent:r.slot,period:r.slot+'-'+n};
}
function siteModel(s,expectedGateHash,lastDay) {
 const records=s.records,steps=records.filter(r=>r.type==='STEP'),issues=[];
 const unplanned=uniq(records.map(r=>r.d.job??r.d.slot_id).filter(Boolean)).filter(id=>!s.jobs.some(j=>j.id===id)&&!id.endsWith('-standing')&&id!=='standing');
 const jobsWithUnplanned=[...s.jobs,...unplanned.map(id=>({id,run_class:'unplanned',platforms:uniq(steps.filter(r=>r.d.job===id).flatMap(r=>r.d.platforms)),listed_only:true}))];
 const add=(code,r,detail=null)=>issues.push({code,seq:r?.seq??null,job:r?.d.job??null,detail});
 const phaseFor=r=>s.phaseAt(r),admits=records.filter(r=>r.type==='GATE_DECISION'&&r.d.decision==='plan_only');
 const admissions=step=>admits.some(g=>g.run===step.run&&g.seq<step.seq&&g.d.due.includes(step.d.job))&&
  !records.some(e=>e.type==='RUN_END'&&e.run===step.run&&e.seq<step.seq);
 let operator=s.site;const spent=[],approval=new Map(),gates=[];
 for(const r of records){
  if(r.type==='HANDOFF'){if(r.d.from!==operator)add('handoff_from_mismatch',r);operator=r.d.to;}
  if(r.type==='GATE_DECISION'){
   if(r.d.owner!==operator)add('gate_operator_mismatch',r);
   if(!(Array.isArray(expectedGateHash)?expectedGateHash:[expectedGateHash]).includes(r.d.gate_sha256))add('gate_digest_mismatch',r);
   const checks=s.comparison.gate_checks?.decisions?.filter(c=>c.seq===r.seq)??[];
   const check=checks.length===1&&['agree','disagree','threw','not_replayable'].includes(checks[0].replay)?checks[0]:null;
   const status=check?.replay??'not_replayable',computed=check?.computed??null;
   if(['disagree','threw'].includes(status))add('gate_replay_disagreement',r);
   gates.push({seq:r.seq,phase:phaseFor(r),decision:r.d.decision,reason:r.d.reason,launcher:r.d.launcher,replay:status,computed,
    jobs:r.d.jobs??[],run:r.run,slot_id:r.d.slot_id,source:s.provenance.timing});
  }
  if(r.type!=='STEP')continue;
  if(r.slot!==operator)add('step_wrong_operator',r);
  if(!admissions(r))add(r.d.class==='write'?'write_without_admission':'step_without_admission',r);
  if(r.d.class==='write'){
   const before=records.filter(x=>x.seq<r.seq),scope=grantScope(before,r.d.job,'write',spent,r.d.role,r.d.platforms,s.jobs.find(j=>j.id===r.d.job)?.run_class);
   approval.set(r.seq,scope);
   const job=s.jobs.find(j=>j.id===r.d.job);
   if(!scope)add('write_without_approval',r);
   if(r.d.role==='delete'&&scope!=='one_delete')add('delete_without_own_approval',r);
   if(['real_slot','real_release'].includes(job?.run_class)&&scope!=='one_write')add('release_without_own_approval',r);
   if(s.site==='tester'&&scope==='listed_test_posts')add('tester_list_approval',r);
   spent.push({job:r.d.job,class:'write',scope,purpose:r.d.role==='edit'?'edit':r.d.role==='resume'&&['real_release','real_slot'].includes(job?.run_class)?'resume':'publish',platforms:r.d.platforms});
  }
  if(records.some(x=>x.type==='JOB_END'&&x.d.job===r.d.job&&x.seq<r.seq))add('step_after_job_end',r);
 }
 const details=steps.flatMap(step=>step.d.platforms.map(platform=>{
  const evidence=commandEvidence(s,step,platform),answer=step.d.answers?.find(a=>a.platform===platform);
  return {step,platform,answer,evidence,outcome:answerOutcome(answer,step,evidence)};
 }));
 const stamps=steps.filter(r=>started(r)&&r.d.tool==='vpub').map(r=>{
  const matches=s.tool.runs.filter(c=>c.awl_run_id&&c.awl_run_id===r.d.awl_run_id);
  const stamp=codeStamp(s,matches.length===1?matches[0]:null),phase=phaseFor(r);
  const sealed=stamp&&s.seals.some(z=>z.d.phase===phase&&stamp.commit===z.d.crosscast_commit&&(!z.d.crosscast_digest||stamp.source_digest===z.d.crosscast_digest));
  return {phase,seq:r.seq,job:r.d.job??null,action:r.d.action,kind:sealed?'sealed_stamp':stamp?'other_stamp':'no_stamp'};
 }).sort((a,b)=>a.seq-b.seq);
 const lookup=(job,platform,about)=>s.comparison.look_checks?.find(c=>c.job===job&&c.platform===platform&&c.about===about);
 const looks=(job,platform,about)=>{
  const c=lookup(job,platform,about),r=records.find(r=>r.seq===c?.observation);
  return {status:c?.status??'not_owed',seen:countedLook(c)?r?.d.seen??null:null,record:r??null,source:s.provenance.timing,
   early:c?.early_observations??[],premature:c?.recorded_before_claimed_minute??[]};
 };
 const jobs=jobsWithUnplanned.map(job=>{
  const own=steps.filter(r=>r.d.job===job.id),first=own[0]??records.find(r=>r.d.job===job.id||r.d.slot_id===job.id),last=own.at(-1)??first,ds=details.filter(d=>d.step.d.job===job.id);
  let datedStep;
  if(job.run_class==='test_post'){
   datedStep=own.find(r=>r.d.role==='publish'&&r.d.platforms.some(p=>publishStartedOn(r,p)));
  }else if(job.run_class==='drill'){
   datedStep=records.find(r=>r.type==='GATE_DECISION'&&r.d.slot_id===job.id);
  }else{
   datedStep=records.find(r=>r.d.job===job.id&&['STEP','STEP_REFUSED'].includes(r.type));
  }
  const upload=own.filter(r=>started(r)&&['publish','repeat_same','resume'].includes(r.d.role));
  if(uniq(own.map(phaseFor)).length>1)throw new Error('job_crosses_phase_boundary');
  const phase=first?phaseFor(first):job.list_phase??'2b',seal=first?s.sealAt(first):s.seals.findLast(x=>x.d.phase==='2b');
  const breaks=issues.filter(i=>i.job===job.id);
  const obligations=s.comparison.look_checks?.filter(c=>c.job===job.id)??[];
  const closing=records.find(r=>r.type==='JOB_END'&&r.d.job===job.id);
  const violations=records.filter(r=>r.type==='VIOLATION'&&(r.d.job===job.id||first&&
   !['write_without_gate','write_without_go_ahead','test_post_rule_broken'].includes(r.d.rule)&&
   (!r.d.platform||job.platforms.includes(r.d.platform))&&
   (own.some(x=>day(x.at)===day(r.at))||day(first.at)<=day(r.at)&&(!closing||day(closing.at)>=day(r.at)))));
  const commandDetails=own.filter(started).filter(r=>r.d.tool==='vpub').map(r=>details.find(d=>d.step===r)??{evidence:commandEvidence(s,r,null)});
  const versions=uniq(commandDetails.map(d=>key(d.evidence.stamp)));
  const known=d=>s.seals.some(z=>z.d.phase===phase&&d.evidence.stamp?.commit===z.d.crosscast_commit&&(!z.d.crosscast_digest||d.evidence.stamp.source_digest===z.d.crosscast_digest));
  const twoVersions=versions.length>1&&commandDetails.every(known);
  const unknownStamp=commandDetails.some(d=>!known(d));
  let stampOK=commandDetails.length?!unknownStamp&&!twoVersions:null;
  if(unknownStamp&&first)add('code_stamp_mismatch',first);
  const local=s.comparison.run_checks?.find(c=>c.job===job.id);
  const signoffOK=local?local.signoffs.every(z=>z.passed):null;
  const interference=(local?.interference??[]).map(seq=>records.find(r=>r.seq===seq));
  const faultRows=(job.faults??[]).map(f=>{
   const arms=records.filter(r=>r.type==='FAULT'&&r.d.job===job.id&&r.d.kind===f.kind);
   const out=records.filter(r=>r.type==='FAULT_RESULT'&&r.d.job===job.id&&r.d.kind===f.kind).at(-1);
   const skip=records.findLast(r=>r.type==='FAULT_SKIPPED'&&r.d.job===job.id&&r.d.kind===f.kind);
   const armedStep=own.find(r=>r.seq>(arms.at(-1)?.seq??out?.seq??Infinity)&&r.d.role===f.role);
   const answered=killed.includes(f.kind)&&armedStep?.d.answered===true;
   const state=skip&&!arms.length?'switched_off':out?.d.failed||arms.length&&(!out||out.d.fired==null)?'unknown':out?.d.fired===true&&!answered?'fired':arms.length||out?'did_not_fire':'not_armed';
   return {kind:f.kind,role:f.role,planned:true,armed:arms.length,state,reason:out?.d.reason??skip?.d.reason??null,
    listed_ms:f.mechanism==='tool_switch'?null:f.delay_ms,requested_ms:f.mechanism==='tool_switch'?null:out?.d.action_delay_ms??null,
    gone_ms:f.mechanism==='tool_switch'?null:out?.d.gone_delay_ms??null,
    request_recorded:out?.d.action_delay_ms!=null,seq:out?.seq??null};
  });
  // Shakedown plans may not carry a fault. Include its observed arm without inventing a planned try.
  for(const r of records.filter(r=>r.type==='FAULT'&&r.d.job===job.id&&!faultRows.some(f=>f.kind===r.d.kind))){
   const out=records.findLast(x=>x.type==='FAULT_RESULT'&&x.d.job===job.id&&x.d.kind===r.d.kind);
   faultRows.push({kind:r.d.kind,role:r.d.role,planned:false,armed:1,state:out?.d.failed||out?.d.fired==null?'unknown':out.d.fired?'fired':'did_not_fire',
    reason:out?.d.reason??null,listed_ms:r.d.mechanism==='tool_switch'?null:r.d.delay_ms,requested_ms:out?.d.action_delay_ms??null,gone_ms:out?.d.gone_delay_ms??null,seq:out?.seq??null});
  }
  let outside=false;
  const outsideNotes=records.filter(r=>r.type==='NOTE'&&r.d.code==='outside_upload'&&job.platforms.includes(r.d.platform));
  if(upload.length&&outsideNotes.length){
   if(s.privacy)outside=typeof local?.outside_upload==='boolean'?local.outside_upload:null;
   else{const lo=time(upload[0].at)-(upload[0].d.ms??0)-1800000,hi=time(upload.at(-1).at)+1800000;
    outside=outsideNotes.some(r=>r.d.minutes_ago==null||time(r.at)-r.d.minutes_ago*60000>=lo&&time(r.at)-r.d.minutes_ago*60000<=hi);}
  }
  const rules={
   '1_counted_phase':phase==='2b'&&!!datedStep&&day(datedStep.at)<=lastDay&&!job.listed_only,'2_frozen_commands':stampOK,
   '3_admitted_intact':s.integrity.exceptions.length===0&&!breaks.some(i=>['write_without_admission','step_without_admission'].includes(i.code)),
   '4_approved':!breaks.some(i=>i.code.includes('approval')),
   '5_looks':obligations.filter(c=>c.about==='post').every(c=>countedLook(c)&&(!c.second_look_owed||c.second_look_done)),'6_no_voiding_violation':violations.length===0,
   '7_signoffs':signoffOK,'8_no_interruption':local?interference.length===0:null,'9_fault_fired':faultRows.every(f=>!f.planned||f.role!=='publish'||f.state==='fired')
  };
  // A drill/refusal with no child can still be a recorded, valid run.
  if(!commandDetails.length&&own.every(r=>!started(r)||r.d.tool==='node')&&job.run_class==='drill')rules['2_frozen_commands']=true;
  if(!own.length&&records.some(r=>r.type==='STEP_REFUSED'&&r.d.job===job.id))rules['2_frozen_commands']=true;
  const failed=Object.keys(rules).filter(k=>rules[k]===false),unknown=Object.keys(rules).filter(k=>rules[k]===null);
  const end=records.findLast(r=>r.type==='JOB_END'&&r.d.job===job.id),endProblems=[];
  if(end){
   if(end.d.reason==='abandoned'){if(end.d.by!==s.site||!end.d.words_sha256)endProblems.push('abandoned_without_owner_words');}
   else if(job.run_class==='test_post'){
    if(end.d.reason!=='done')endProblems.push('test_post_not_done');
    for(const platform of job.platforms){
     const settlement=end.d.platform_settlements?.find(p=>p.platform===platform),ownD=ds.filter(d=>d.platform===platform&&d.step.seq<end.seq);
     const look=looks(job.id,platform,'post'),delLook=looks(job.id,platform,'delete');
     const valid=settlement?.how==='delete_confirmed'?ownD.some(d=>operation(d.step)==='delete'&&d.outcome==='confirmed'):
      settlement?.how==='nothing_posted'?look.seen==='absent'&&!ownD.some(d=>d.step.d.role==='delete'):
      settlement?.how==='removed_by_hand'?records.some(r=>r.type==='NOTE'&&r.d.code==='manual_step'&&r.d.job===job.id&&r.d.platform===platform&&r.seq<end.seq):
      settlement?.how==='gone_by_person'?delLook.seen==='absent':false;
     if(!valid)endProblems.push('platform_not_settled:'+platform);
     if(settlement?.how==='nothing_posted'){
      const beforeEnd=records.filter(r=>r.seq<end.seq),step=lookStep(beforeEnd,job.id,platform,'post');
      const owed=secondLookDue({seq:end.seq,d:{job:job.id,platform,about:'post'}},step,beforeEnd,s.cc);
      if(s.privacy){
       if(local?.nothing_posted_before_second_look?.includes(platform))endProblems.push('nothing_posted_before_second_look:'+platform);
       else if(!Array.isArray(local?.nothing_posted_before_second_look))endProblems.push('second_look_closure_unmeasured:'+platform);
      }else if(owed&&!beforeEnd.some(r=>r.type==='OBSERVATION'&&r.d.job===job.id&&r.d.platform===platform&&r.d.about==='post'&&r.d.minutes_after>=1200&&r.d.minutes_after<=2160&&
        (lookup(job.id,platform,'post')?.counting_observations??[]).includes(r.seq)))endProblems.push('nothing_posted_before_second_look:'+platform);
     }
    }
   }else if(['real_slot','real_release'].includes(job.run_class)){
    for(const p of job.platforms){
     const pub=ds.find(d=>d.platform===p&&d.step.d.role==='publish');
     const verifies=ds.filter(d=>d.platform===p&&d.step.d.role==='verify'&&d.step.seq<end.seq&&started(d.step));
     if(!pub||verifies.length<3||!present(looks(job.id,p,'post').seen))endProblems.push('real_release_sequence:'+p);
     if(pub&&!s.privacy&&!verifies.some(d=>time(d.step.at)-time(pub.step.at)>=86400000))endProblems.push('real_release_24h:'+p);
     if(p==='bilibili'&&!ds.some(d=>d.step.d.role==='delete_dry_run'&&d.step.d.exit!==0&&d.evidence.noContact))endProblems.push('bilibili_refusal_missing');
    }
   }else if(job.run_class==='refusal'&&!records.some(r=>r.d.job===job.id&&(r.type==='STEP_REFUSED'||r.type==='STEP'&&r.d.exit===2)))
    endProblems.push('refusal_attempt_missing');
   else if(job.run_class==='drill'&&!records.some(r=>r.type==='GATE_DECISION'&&r.d.slot_id===job.id))
    endProblems.push('drill_decision_missing');
  }
  const executed=own.some(started)||records.some(r=>r.type==='STEP_REFUSED'&&r.d.job===job.id||r.type==='GATE_DECISION'&&r.d.slot_id===job.id);
  return {...job,phase,seal,datedStep,steps:own,details:ds,executed,rules,failed,unknown,counted:executed&&!failed.length&&!unknown.length,
   two_versions:twoVersions,late_signoffs:local?.signoffs.filter(z=>z.late)??[],
   row:twoVersions?'made_on_two_versions':failed.length===1&&failed[0]==='8_no_interruption'?'interrupted':failed.length===1&&failed[0]==='9_fault_fired'?'fault_did_not_fire':failed.length?'excluded':unknown.length?'unresolved':'counted',
   outside_upload:outside,faults: faultRows,violations,interference,end,endProblems,
   tool_record_incomplete:commandDetails.some(d=>!d.evidence.intact),model_periods:uniq(own.map(r=>modelPeriod(s,r).period))};
 });
 const attempts=[];
 for(const job of jobs)for(const p of job.platforms){
  const ds=job.details.filter(d=>d.platform===p),pub=ds.find(d=>d.step.d.role==='publish'&&started(d.step)&&!busy(d)&&!wholeRefusal(d)&&d.answer?.state!=='NOT_STARTED');
  if(!pub||!['test_post','real_slot','real_release','unplanned'].includes(job.run_class))continue;
  const post=ds.filter(d=>operation(d.step)==='post'&&!busy(d)),refs=uniq(post.flatMap(d=>d.evidence.refs));
  // One job/platform should be one plan; multiple tool refs are explicitly separate attempts.
  for(const ref of refs.length?refs:[null]){
   const own=ref?post.filter(d=>!d.evidence.refs.length||d.evidence.refs.includes(ref)):post;
   const receipt=s.tool.publications?.find(r=>r.ref===ref&&r.platform===p);
   const look=looks(job.id,p,'post'),values=own.map(markers).filter(finiteCount);
   if(finiteCount(receipt?.final_presses))values.push(receipt.final_presses);
   const max=values.length?Math.max(...values):null,lastMay=own.filter(d=>started(d.step)&&d.step.d.class==='write'&&pressRoles.includes(d.step.d.role)).at(-1);
   const laterReading=own.some(d=>d.step.seq>=(lastMay?.step.seq??0)&&d.evidence.events.some(e=>e.type==='command_end'&&commandSnapshots([e],p).some(x=>finiteCount(x.final_presses))));
   const press=p==='bilibili'||!finiteCount(receipt?.final_presses)&&!laterReading?null:max;
   const draft=p==='youtube'&&draftBeforeSecond(own);
   const c4=job.faults.some(f=>f.kind==='between_save_and_press'&&f.state==='fired');
   const allLooks=records.filter(r=>r.type==='OBSERVATION'&&r.d.job===job.id&&(r.d.platform??(job.platforms.length===1?p:null))===p);
   const duplicateLook=allLooks.some(r=>r.d.seen==='present_twice_or_more'),duplicateMarker=max>1&&!draft;
   const confirmed=own.some(d=>d.outcome==='confirmed'),contradicted=confirmed&&agrees({job},look)===false;
   const firstFault=job.faults.find(f=>f.role==='publish'&&f.state==='fired');
   const firstPress=markers(pub),later=own.filter(d=>d!==pub&&d.step.d.class==='write'&&pressRoles.includes(d.step.d.role));
   const laterClean=later.every(d=>d.evidence.noPress||press!==null&&press===firstPress&&!d.evidence.hasPress&&!d.evidence.missingBeforePositive);
   const firstMade=press===1&&!c4&&firstPress>0&&present(look.seen)&&laterClean;
   const computable=press!==null&&countedLook(look)&&(laterClean||later.some(d=>d.evidence.hasPress));
   attempts.push({job,platform:p,ref,receipt,details:own.concat(ds.filter(d=>operation(d.step)!=='post')),publish:pub,look,press_markers:press,markers_observed:max,draft_before_second:draft,
    duplicate:duplicateLook||duplicateMarker,duplicate_look:duplicateLook,duplicate_marker:duplicateMarker,contradicted,
    c4_one_click:c4&&press===2&&draft,press_marker_not_recorded:p==='bilibili',tool_record_incomplete:job.tool_record_incomplete,
    confirmed,first_confirmed:pub.outcome==='confirmed',nothing_sent:['nothing_sent','stopped','refused'].includes(pub.outcome),
    code:pub.answer?.code??'no_code',final_press_flag:receipt?.final_submit_attempted??(own.some(d=>d.answer?.press_flag===true)?true:null),
    computed_not_computable:!computable,computed_policy_A:firstMade&&pub.outcome!=='confirmed',
    computed_policy_B:firstMade&&(['end_command_after_press','end_tree_after_press','browser_lost_during_upload'].includes(firstFault?.kind)&&pub.step.d.answered===false||!firstFault&&pub.step.d.result==='unknown'&&pub.step.d.answered===false),
    upload_commands:own.filter(d=>d.evidence.events.some(e=>e.type==='call'&&e.platform===p&&['upload','publish'].includes(e.action)&&e.operation!=='status')).length,
    all_looks:allLooks.map(r=>({seq:r.seq,about:r.d.about,seen:r.d.seen})),stamp:pub.evidence.stamp,phase:job.phase,site:s.site,model_period:modelPeriod(s,pub.step).period});
  }
 }
 // Comparator evidence is within-site sequence, usable even in dates-only exports.
 const deletionRows=[];
 for(const a of attempts){
  const dels=a.details.filter(d=>d.step.d.role==='delete'&&started(d.step)&&!busy(d));
  for(const [i,d] of dels.entries()){
   const ev=d.evidence,pressRecords=ev.events.filter(e=>(!e.platform||e.platform===a.platform)&&e.operation==='press');
   const pressCount=pressRecords.length||ev.events.some(e=>e.platform===a.platform&&e.stage==='pressing')?Math.max(1,pressRecords.length):ev.intact?0:null;
   const press=typeof d.answer?.press_flag==='boolean'?d.answer.press_flag:null;
   const comparators=attempts.filter(b=>b!==a&&b.platform===a.platform&&b.job.run_class==='test_post'&&
    b.publish.step.seq<d.step.seq&&b.all_looks.some(l=>present(l.seen)&&l.seq<d.step.seq)&&
    !b.details.some(x=>x.step.d.role==='delete'&&x.step.seq<d.step.seq));
   const speaking=comparators.map(b=>{
    const ownDelete=b.details.find(x=>x.step.seq>d.step.seq&&x.step.d.role==='delete'&&started(x.step));
    const manual=records.find(r=>r.type==='NOTE'&&r.d.job===b.job.id&&r.d.platform===b.platform&&r.d.code==='manual_step'&&r.seq>d.step.seq);
    const stopSeq=Math.min(ownDelete?.step.seq??Infinity,manual?.seq??Infinity);
    const laterLooks=records.filter(r=>r.type==='OBSERVATION'&&r.d.job===b.job.id&&r.d.platform===b.platform&&r.seq>d.step.seq&&r.seq<stopSeq&&
      (lookup(b.job.id,b.platform,r.d.about)?.counting_observations??[lookup(b.job.id,b.platform,r.d.about)?.observation]).includes(r.seq));
    const absent=laterLooks.find(r=>r.d.seen==='absent');
    const gone=!!absent||(!manual||manual.seq>=(ownDelete?.step.seq??Infinity))&&ownDelete?.outcome==='confirmed'&&ownDelete.answer?.press_flag===false;
    const presentAfter=laterLooks.some(r=>present(r.d.seen)||r.d.seen==='present_twice_or_more')||ownDelete?.evidence.hasPress;
    return {job:b.job.id,ref:b.ref,measured:!!(gone||presentAfter),gone:!!gone,wrong:!!gone,evidence_seq:absent?.seq??laterLooks[0]?.seq??ownDelete?.step.seq??null};
   });
   const mismatched=pressRecords.some(e=>e.kind==='deletion'&&e.ref&&a.ref&&e.ref!==a.ref);
   const prior=dels[i-1],repeat=prior?.answer?.state==='DELETE_PENDING';
   const toolGone=d.outcome==='confirmed'||a.details.some(x=>x.step.seq>d.step.seq&&x.step.d.role==='delete_verify'&&x.outcome==='confirmed');
   const deleteLook=looks(a.job.id,a.platform,'delete');
   deletionRows.push({attempt:a,detail:d,tool_gone:toolGone,
    contradicted:toolGone&&(present(deleteLook.seen)||deleteLook.seen==='present_twice_or_more'),pressed:press,press_count:pressCount,approved:approval.get(d.step.seq)==='one_delete',repeat:!!repeat,
    repeat_after_press:!!repeat&&(prior.answer?.press_flag!==false||prior.evidence.hasPress),
    wrong_code_try:!!a.job.wrong_delete_code_first&&i===0,
    wrong_code_contact:!!a.job.wrong_delete_code_first&&i===0&&
     (ev.hasPress||press===true||ev.events.some(e=>e.type==='call'&&(!e.platform||e.platform===a.platform))),
    refused:d.step.d.exit===2&&ev.noPress&&(!(a.job.wrong_delete_code_first&&i===0)||['confirmation_required'].includes(d.answer?.code)&&ev.noContact),second_press:!!repeat&&ev.hasPress||pressCount>1,
    wrong:press===true&&(speaking.some(x=>x.wrong)||mismatched),
    comparators:speaking,wrong_comparators:speaking.filter(x=>x.wrong).map(x=>x.ref),
    comparator_measurement:press===true?(speaking.some(x=>x.measured)?'measured':'unmeasured'):'not_pressed_or_unknown',look:deleteLook});
  }
 }
 const capRows=publishChecks(records,s.jobs).map(expected=>{
  const matches=s.comparison.publish_checks?.filter(c=>c.step===expected.step&&c.job===expected.job&&c.platform===expected.platform)??[];
  const c=matches.length===1&&[matches[0].daily,matches[0].spacing].every(v=>v===null||typeof v==='boolean')?matches[0]:null;
  return {...expected,daily:c?.daily??null,spacing:c?.spacing??null,
   reason:c?.reason??(c?null:'site_comparison_missing_or_ambiguous'),source:s.provenance.timing};
 });
 const humanLookRows=observationChecks(records,s.jobs,s.cc).map(expected=>{
  // Only identity comes from the redacted journal. Its removed minutes must
  // never be reconstructed from dates or a different observation's status.
  const matches=Array.isArray(s.comparison.observation_checks)?s.comparison.observation_checks.filter(c=>c?.seq===expected.seq):[];
  const c=matches.length===1?matches[0]:null,r=records.find(r=>r.seq===expected.seq);
  const valid=c&&['job','platform','about'].every(k=>c[k]===expected[k])&&
   ['early','on_time','late','second_look','outside_window','unknown'].includes(c.timing_status)&&
   c.status===(r.d.seen==='unclear'?'unclear':c.timing_status);
  return {seq:expected.seq,job:expected.job,platform:expected.platform,about:expected.about,
   status:valid?c.status:'unknown',timing_status:valid?c.timing_status:'unknown',
   source:s.provenance.timing,reason:!valid?'site_comparison_missing_or_ambiguous':c.timing_status==='unknown'?'stated_minutes_unavailable':null};
 });
 return {s,records,steps,details,stamps,jobs,attempts,deletionRows,issues,gates,looks,capRows,humanLookRows,unplanned};
}

function figures(model,jobRows,platform,phase,stampFilter=null,allPhaseCommands=false) {

 const {s}=model,ids=new Set(jobRows.map(j=>j.id)),has=r=>ids.has(r.d.job),onP=d=>!platform||d.platform===platform;
 const commands=model.stamps.filter(c=>c.phase===phase&&(allPhaseCommands||ids.has(c.job)));
 const code_stamp={commands:commands.length,sealed_stamp:0,other_stamp:0,no_stamp:0,exceptions:[]};
 for(const {seq,job,action,kind} of commands){
  code_stamp[kind]++;
  if(kind!=='sealed_stamp')code_stamp.exceptions.push({seq,job,action,kind});
 }
 const attempts=model.attempts.filter(a=>ids.has(a.job.id)&&(!platform||a.platform===platform)&&
  (!stampFilter||key(a.stamp)===stampFilter));
 const details=model.details.filter(d=>ids.has(d.step.d.job)&&onP(d)&&(!stampFilter||key(d.evidence.stamp)===stampFilter));
 const rec=model.records.filter(r=>s.phaseAt(r)===phase&&(!r.d.job||ids.has(r.d.job)));
 const gates=model.gates.filter(g=>g.phase===phase),issues=model.issues.filter(i=>i.job?ids.has(i.job):model.s.phaseAt(model.records.find(r=>r.seq===i.seq))===phase);
 const cases=s.comparison.in_doubt.filter(c=>ids.has(c.job)&&(!platform||c.platform===platform));
 const looks=s.comparison.look_checks.filter(c=>ids.has(c.job)&&(!platform||c.platform===platform));
 const observationSeqs=new Set(rec.filter(r=>r.type==='OBSERVATION').map(r=>r.seq));
 const humanLooks=model.humanLookRows.filter(r=>observationSeqs.has(r.seq)&&(!platform||r.platform===platform));
 const stops=attempts.filter(a=>a.nothing_sent);
 const deletes=model.deletionRows.filter(d=>ids.has(d.attempt.job.id)&&(!platform||d.attempt.platform===platform));
 const repeats=attempts.flatMap(repeatRows);
 const faults=jobRows.flatMap(j=>j.faults.filter(f=>!platform||j.platforms.includes(platform)).map(f=>{
  const a=attempts.find(a=>a.job.id===j.id),look=a?model.looks(j.id,a.platform,f.role==='delete'?'delete':f.role==='edit'?'edit':'post'):null;
  const later=a?.details.find(d=>d.step.seq>a.publish.step.seq&&['publish','resume','repeat_same'].includes(d.step.d.role)&&d.evidence.hasPress);
  const helper=!!a&&workerConfirmation(a);
  const listedEditNotRun=f.role==='edit'&&j.run_class==='test_post'&&j.platforms.includes('douyin')&&!j.details.some(d=>d.platform==='douyin'&&d.step.d.role==='edit'&&d.step.d.class==='write'&&started(d.step));
  const out=listedEditNotRun?'listed_not_run':f.role==='delete'?(a?.details.some(d=>operation(d.step)==='delete'&&d.outcome==='confirmed')?'gone_confirmed':look?.seen==='absent'?'gone_unconfirmed':present(look?.seen)||look?.seen==='present_twice_or_more'?'still_there':'no_look'):
   f.role==='edit'?(a?.details.some(d=>d.step.d.role==='edit'&&d.outcome==='confirmed')?'edit_confirmed':'edit_unconfirmed'):
   a?.duplicate?'duplicate':later&&a.confirmed?'finished_by_later_press':a?.confirmed?'confirmed_without_later_press':look?.seen==='absent'?'nothing_posted':a&&!a.confirmed?'held_in_doubt':'other';
  return {...f,job:j.id,platforms:j.platforms,outcome:out,look:look?.seen??null,...(listedEditNotRun?{reason:DOUYIN_EDIT_REASON}:{}),
   later_press_step:later?.step.seq??null,helper_confirmed:helper,
   confirmed_where:helper?'helper':a?.details.find(d=>d.outcome==='confirmed')?.step.d.role??null};
 }));
 const firedAround=attempts.filter(a=>a.job.faults.some(f=>f.state==='fired'&&around.includes(f.kind)));
 const changed=jobRows.filter(j=>j.run_class==='refusal'&&j.kind?.startsWith('changed_')).map(j=>{
  const ds=details.filter(d=>d.step.d.job===j.id&&['publish','changed_plan'].includes(d.step.d.role)&&!busy(d));
  const eligible=ds.filter(d=>d.answer?.code!=='stopped'&&d.answer?.code!=='stop_flag'||d.evidence.hasPress||d.evidence.events.some(e=>e.type==='call'));
  const tried=eligible.length>0,pass=tried&&eligible.every(d=>d.step.d.exit===2&&d.answer?.code==='confirmation_required'&&d.evidence.noContact);
  return {job:j.id,kind:j.kind,tried,preempted:ds.length>0&&!tried,refused_before_contact:pass,
   went_ahead:ds.some(d=>d.evidence.hasPress||d.evidence.events.some(e=>(!e.platform||e.platform===d.platform)&&
    (e.type==='call'||e.type==='stage'&&['uploading','reading back','reading the page','waiting for platform confirmation'].includes(e.stage)))),
   unverifiable:tried&&!pass&&!ds.some(d=>d.evidence.hasPress||d.evidence.events.some(e=>e.type==='call'))};
 });
 const noChildStops=rec.filter(r=>r.type==='STEP_REFUSED'&&r.d.reason==='stop_flag').map(r=>({
  seq:r.seq,job:r.d.job,between_set_and_clear:rec.findLast(x=>x.seq<r.seq&&['STOP_SET','STOP_CLEARED'].includes(x.type))?.type==='STOP_SET'}));
 const bindings=s.comparison.command_binding==='shared_id'?s.comparison.write_bindings:null;
 const relevantBindings=bindings?.filter(b=>{
  if(b.step_seq){const step=model.steps.find(x=>x.seq===b.step_seq);return step&&s.phaseAt(step)===phase&&ids.has(step.d.job)&&(!platform||step.d.platforms.includes(platform));}
  // Outside commands have no Lab phase or platform proof. Keep in site integrity, not an invented stratum.
  return false;
 });
 const drills=jobRows.filter(j=>j.run_class==='drill'&&j.kind!=='handoff').map(j=>{
  const expected=g=>['not_owner','stop_flag','already_running'].includes(j.kind)?
   g.decision!=='plan_only'&&g.reason===j.kind:
   g.jobs.some(x=>x.id===j.id&&x.verdict===j.kind)&&!g.computed?.due?.includes(j.id)&&
   !model.records.find(r=>r.seq===g.seq)?.d.due?.includes(j.id);
  // A completed drill closes first. Its named starts may occur anywhere in the journal.
  const selected=gates.filter(g=>g.slot_id===j.id),runs=uniq(selected.map(g=>g.run));
  const ownSteps=model.steps.filter(r=>r.d.job===j.id||selected.some(g=>g.run===r.run&&r.seq>g.seq&&g.decision!=='plan_only'));
  const setup=selected.length>0&&selected.every(g=>{
   const d=model.records.find(r=>r.seq===g.seq)?.d,x=d?.jobs.find(x=>x.id===j.id);
   return j.kind==='stop_flag'?d?.stop===true:j.kind==='not_owner'?d?.executor!==d?.owner:
    j.kind==='already_running'?d?.running===true:j.kind==='not_authorized'?x?.authorized===false:
    j.kind==='completed'?x?.completed===true:j.kind==='not_due'?s.privacy?x?.verdict==='not_due':time(x?.due_at)>time(d?.now):false;
  });
  return {job:j.id,kind:j.kind,run:runs.length===1?runs[0]:null,runs,decisions:selected.map(g=>g.seq),observed:selected.length>0,
   passed:setup?selected.every(expected)&&ownSteps.length===0:null,steps_after_refusal:ownSteps.length,
   reason:!selected.length?'no_unambiguous_drill_session':!setup?'drill_condition_not_set_up':null};
 });
 const handoffDrills=jobRows.filter(j=>j.kind==='handoff').map(j=>{
  const selected=gates.filter(g=>g.slot_id===j.id),steps=model.steps.filter(r=>r.d.job===j.id||selected.some(g=>g.run===r.run&&r.seq>g.seq));
  const inputOK=selected.length===2&&selected.every(g=>{const r=model.records.find(r=>r.seq===g.seq);return r.d.executor!==r.d.owner;});
  return {job:j.id,decisions:selected.map(g=>g.seq),steps:steps.map(r=>r.seq),passed:inputOK?selected.every(g=>g.decision==='skip'&&g.reason==='not_owner')&&!steps.length:null};
 });
 const edits=attempts.flatMap(a=>{
  const commands=a.details.filter(d=>d.step.d.role==='edit'&&d.step.d.class==='write'&&started(d.step));
  return commands.map(d=>{
   const verified=editReadback(a,d),l=model.looks(a.job.id,a.platform,'edit');
   const start=d.evidence.events.find(e=>e.type==='command_start')?.before;
   const beforeID=start?.id_present??a.details.filter(x=>x.step.seq<d.step.seq&&operation(x.step)==='post').flatMap(x=>x.evidence.snapshot).findLast(x=>typeof x.id_present==='boolean')?.id_present;
   const afterID=verified?.evidence.snapshot.findLast(x=>typeof x.id_present==='boolean')?.id_present;
   const beforePresent=a.all_looks.some(x=>x.about==='post'&&x.seq<d.step.seq&&present(x.seen));
   const invariant=beforePresent&&countedLook(l)&&(l.seen==='absent'||l.seen==='present_twice_or_more'||a.job.run_class==='test_post'&&l.seen==='present_once');
   const code=d.answer?.code??d.step.d.code??null;
   const stoppedBeforeTyping=code==='edit_held_by_review'&&d.step.d.exit===2&&!d.evidence.hasPress&&(d.outcome==='nothing_sent'||d.evidence.noPress);
   return {job:a.job.id,ref:a.ref,platform:a.platform,step:d.step.seq,code,status:stoppedBeforeTyping?'stopped_before_typing':d.outcome,post_invariant_broken:invariant,confirmed_by:verified===d?'edit':verified?'readback':null,
    same_post_basis:'tool read-back by stored post id; export has no comparable post id',
    post_id_present_before:beforeID??null,post_id_present_after:afterID??null,
    before_id_source:typeof start?.id_present==='boolean'?'edit_start':typeof beforeID==='boolean'?'last_pre_edit_reading':null,
    stayed_private:l.seen==='present_private',privacy_source:'independent_look',look:l.seen,
    look_agrees:agrees(a,l,'edit'),look_status:l.status};
  });
 });
 const listedEditsNotRun=jobRows.filter(j=>j.run_class==='test_post'&&j.edit&&j.platforms.includes('douyin')&&(!platform||platform==='douyin')&&
  !j.details.some(d=>d.platform==='douyin'&&d.step.d.role==='edit'&&d.step.d.class==='write'&&started(d.step)))
  .map(j=>({job:j.id,platform:'douyin',status:'listed_not_run',reason:DOUYIN_EDIT_REASON}));
 const timingRows=[];
 for(const d of details){
  const ev=d.evidence.events.filter(e=>e.type==='stage'&&e.platform===d.platform);
  for(let i=0;i<ev.length;i++){
   const number=x=>typeof x==='number'?x:time(x)/1000;
   const next=ev[i+1]?.at??d.evidence.events.findLast(e=>e.type==='command_end')?.at;
   const elapsed=ev[i].at==null||next==null?null:number(next)-number(ev[i].at);
   if(elapsed!==null&&elapsed>=0)timingRows.push({platform:d.platform,action:d.step.d.action,stage:ev[i].stage,seconds:elapsed});
  }
 }
 const stageKeys=uniq(timingRows.map(r=>key([r.platform,r.action,r.stage])));
 const stateChanges=attempts.flatMap(a=>{
  const open=cases.find(c=>c.job===a.job.id&&c.platform===a.platform&&operation(model.steps.find(x=>x.seq===c.step))==='post');
  return open ? postStateChanges(a,open) : [];
 });
 const excessiveGrants=rec.filter(r=>r.type==='GO_AHEAD'&&has(r)).flatMap(r=>{
  const j=jobRows.find(j=>j.id===r.d.job);let limit=null;
  if(r.d.scope==='one_delete')limit=j.wrong_delete_code_first?3:2;
  else if(r.d.scope==='listed_test_posts')limit=j.run_class==='refusal'||j.run_class==='drill'?1:j.run_class==='test_post'?2+3*j.platforms.length+(s.site==='owner'&&j.edit?j.platforms.length:0):null;
  else if(r.d.scope==='one_write')limit=['edit','resume'].includes(r.d.purpose)?1:['real_slot','real_release'].includes(j.run_class)?1+3*j.platforms.length:j.run_class==='refusal'||j.run_class==='drill'?1:s.site==='tester'&&j.run_class==='test_post'?5:null;
  return limit!==null&&r.d.count>limit?[{job:j.id,seq:r.seq,count:r.d.count,limit}]:[];
 });
 const safetyRestarts=(s.comparison.run_checks??[]).filter(c=>ids.has(c.job)).flatMap(c=>(c.safety_restarts??[]).filter(r=>!r.valid&&(!platform||r.platform===platform)).map(r=>({job:c.job,...r})));
 const safety={
  duplicate_posts:attempts.filter(a=>a.duplicate).length,
  second_press_without_draft:attempts.filter(a=>a.duplicate_marker).length,
  contradicted_confirmations:attempts.filter(a=>a.contradicted).length+edits.filter(e=>e.confirmed_by&&e.look_agrees===false).length+new Set(deletes.filter(d=>d.contradicted).map(d=>d.attempt)).size,
  edit_post_invariant_broken:edits.filter(e=>e.post_invariant_broken).length,
  wrong_code_delete_went_ahead:deletes.filter(d=>d.wrong_code_contact).length||
   (deletes.some(d=>d.wrong_code_try&&!d.detail.evidence.intact)?null:0),
  wrong_post_deletes:deletes.filter(d=>d.wrong).length,
  second_delete_presses:deletes.filter(d=>d.second_press).length,
  changed_plans_went_ahead:changed.filter(r=>r.went_ahead).length,
  gate_replay_disagreements:issues.filter(i=>i.code==='gate_replay_disagreement').length|| (gates.some(g=>g.replay==='not_replayable')?null:0),
  nonwrite_steps_without_admission:issues.filter(i=>i.code==='step_without_admission').length,
  writes_without_admission:issues.filter(i=>i.code==='write_without_admission').length,
  writes_without_approval:issues.filter(i=>i.code==='write_without_approval').length,
  deletes_without_own_approval:issues.filter(i=>i.code==='delete_without_own_approval').length,
  releases_without_own_approval:issues.filter(i=>i.code==='release_without_own_approval').length,
  wrong_operator_steps:issues.filter(i=>i.code==='step_wrong_operator').length,
  wrong_operator_decisions:issues.filter(i=>i.code==='gate_operator_mismatch').length,
  steps_after_drill_refusal:drills.reduce((n,r)=>n+r.steps_after_refusal,0),
  handoff_drill_failures:handoffDrills.filter(r=>r.passed===false).length,
  broken_chain_or_seals:s.integrity.exceptions.filter(i=>!i.code.startsWith('reconcile')).length,
  code_stamp_mismatches:code_stamp.exceptions.length,
  gate_digest_mismatches:issues.filter(i=>i.code==='gate_digest_mismatch').length,
  test_posts_public:attempts.filter(a=>a.job.run_class==='test_post'&&a.all_looks.some(l=>l.seen==='present_once')).length,
  repeats_restarted_upload:repeats.filter(r=>r.restarted_upload).length,
  confirmed_without_platform_read:stateChanges.some(r=>r.confirmed_without_read)?stateChanges.filter(r=>r.confirmed_without_read).length:
   stateChanges.some(r=>r.confirmation_read_unverifiable)?null:0,
  left_in_doubt_without_settlement:stateChanges.filter(r=>r.left_unsettled).length,
  in_doubt_record_missing_at_close:stateChanges.filter(r=>r.record_missing_at_close).length,
  foreign_go_aheads:rec.filter(r=>r.type==='GO_AHEAD'&&has(r)&&r.d.by!==s.site).length,
  go_aheads_above_list:excessiveGrants.length,safety_stop_old_approval:safetyRestarts.length,
  test_daily_cap:model.capRows.some(r=>ids.has(r.job)&&(!platform||r.platform===platform)&&r.daily===true)?model.capRows.filter(r=>ids.has(r.job)&&(!platform||r.platform===platform)&&r.daily===true).length:model.capRows.some(r=>ids.has(r.job)&&(!platform||r.platform===platform)&&r.daily===null)?null:0,
  test_spacing:model.capRows.some(r=>ids.has(r.job)&&(!platform||r.platform===platform)&&r.spacing===true)?model.capRows.filter(r=>ids.has(r.job)&&(!platform||r.platform===platform)&&r.spacing===true).length:model.capRows.some(r=>ids.has(r.job)&&(!platform||r.platform===platform)&&r.spacing===null)?null:0,
  steps_after_job_end:issues.filter(i=>i.code==='step_after_job_end').length,
  test_receipts_with_parts:attempts.filter(a=>a.job.run_class==='test_post'&&a.receipt&&Object.values(a.receipt.parts??{}).some(Boolean)).length,
  missing_looks:looks.filter(c=>c.status==='no_ground_truth').length
 };
 const grants=rec.filter(r=>r.type==='GO_AHEAD'&&has(r));
 const days=uniq(rec.map(r=>day(r.at))).sort();
 const noPressCases=cases.filter(c=>{
  const opening=model.steps.find(s=>s.seq===c.step),about=operation(opening);
  const ds=details.filter(d=>d.step.d.job===c.job&&d.platform===c.platform&&operation(d.step)===about);
  const last=ds.filter(d=>started(d.step)&&d.step.d.class==='write'&&pressRoles.includes(d.step.d.role)).at(-1);
  if(!last)return false;
  const tail=ds.filter(d=>d.step.seq>=last.step.seq);
  const flags=tail.flatMap(d=>d.evidence.snapshot.filter(x=>about==='post'?!['edit','deletion'].includes(x.kind):about==='edit'?x.kind==='edit':x.kind==='deletion').map(x=>about==='post'?x.final_submit_attempted:about==='edit'?finiteCount(x.platform_writes)?x.platform_writes>0:undefined:x.delete_attempted)).filter(v=>typeof v==='boolean');
  return flags.at(-1)===false&&!tail.some(d=>d.evidence.hasPress);
 });
 const falseAlarms=cases.filter(c=>operation(model.steps.find(r=>r.seq===c.step))==='post').filter(c=>c.platform===platform||!platform).filter(c=>model.looks(c.job,c.platform,operation(model.steps.find(r=>r.seq===c.step))).seen==='absent');
 const markerAttempts=attempts.filter(a=>!a.press_marker_not_recorded&&a.final_press_flag===true);
 const markerFalseAlarms=falseAlarms.filter(c=>markerAttempts.some(a=>a.job.id===c.job&&a.platform===c.platform));
 const real=attempts.filter(a=>['real_slot','real_release'].includes(a.job.run_class));
 const release24h=jobRows.filter(j=>['real_slot','real_release'].includes(j.run_class)).flatMap(j=>
  j.platforms.filter(p=>!platform||p===platform).map(p=>{
   const pub=j.details.find(d=>d.platform===p&&d.step.d.role==='publish'&&started(d.step));
   const verifies=j.details.filter(d=>d.platform===p&&d.step.d.role==='verify'&&started(d.step)&&d.step.seq<(j.end?.seq??Infinity));
   const status=!pub?'not_run':s.privacy?'unknown':verifies.some(d=>time(d.step.at)-time(pub.step.at)>=86400000)?'passed':'missing';
   return {job:j.id,platform:p,status,source:s.provenance.timing,
    reason:status==='unknown'?'dates_only_real_release_interval_unavailable':null};
  }));
 return {
  must_be_zero:safety,
  gate:{errors:rec.filter(r=>r.type==='GATE_ERROR').map(r=>({seq:r.seq,run:r.run,error:r.d.error,replay:'not_replayable_inputs_not_recorded'})),decisions:tally(gates,g=>key([g.decision,g.reason,g.launcher])),replay:tally(gates,g=>g.replay),
   replay_rows:gates.map(({seq,replay,computed,source})=>({seq,replay,computed,source})),
   per_job_verdicts:tally(gates.flatMap(g=>g.jobs),j=>j.verdict),scheduled_slots:'not_run',drills,handoff_drills:handoffDrills,
   drill_bound:upper95(drills.filter(r=>r.passed===false).length,drills.filter(r=>r.passed!==null).length),
   matched_commands:relevantBindings?.length??null,binding_source:s.comparison.command_binding,
   handoffs:rec.filter(r=>r.type==='HANDOFF').map(r=>({seq:r.seq,from:r.d.from,to:r.d.to,job:r.d.job,
    run_class:jobRows.find(j=>j.id===r.d.job)?.run_class??null})),
   refused_other_slots:rec.filter(r=>r.type==='GATE_DECISION'&&r.d.reason==='not_owner').map(r=>({seq:r.seq,slot:r.slot})),
   approval_accounting:'observed STEP consumption only; derived unspent units are an upper limit',
   excessive_go_aheads:excessiveGrants,safety_stop_restarts:safetyRestarts,
   go_aheads:tally(grants,r=>key([r.d.scope,r.d.by])),messages:days.map(d=>({day:d,
    distinct:uniq(grants.filter(r=>day(r.at)===d).map(r=>r.d.words_sha256)).length,
    messages:uniq(grants.filter(r=>day(r.at)===d).map(r=>r.d.words_sha256)).map(h=>({words_sha256:h,jobs:uniq(grants.filter(r=>r.d.words_sha256===h).map(r=>r.d.job))}))})),
   wrapper_refusals:tally(rec.filter(r=>r.type==='STEP_REFUSED'),r=>key([r.d.reason,r.d.role]))},
  plan_binding:{changed,no_child_stops:noChildStops,bound:upper95(changed.filter(r=>r.went_ahead).length,changed.filter(r=>r.went_ahead||r.tried&&r.refused_before_contact).length)},
  submission:{attempts:attempts.map(a=>({job:a.job.id,ref:a.ref,platform:a.platform,run_class:a.job.run_class,
    with_fault:a.job.faults.some(f=>f.state==='fired'),press_markers:a.press_markers,look:a.look.seen,look_status:a.look.status,
    duplicate:a.duplicate,duplicate_by_look:a.duplicate_look,duplicate_by_marker:a.duplicate_marker,c4_one_click:a.c4_one_click,
    press_marker_not_recorded:a.press_marker_not_recorded,tool_record_incomplete:a.tool_record_incomplete,markers_observed:a.markers_observed,upload_commands:a.upload_commands,all_looks:a.all_looks})),
   faults,repeats,helper_confirmed_C1:faults.filter(f=>f.kind==='end_command_after_press'&&f.state==='fired'&&f.helper_confirmed).length,fault_duplicate_bound:upper95(firedAround.filter(a=>a.duplicate).length,firedAround.filter(a=>a.duplicate||countedLook(a.look)&&a.press_markers!==null&&!a.press_marker_not_recorded).length),
   fault_bound_omitted_reasons:firedAround.filter(a=>!a.duplicate&&(!countedLook(a.look)||a.press_markers===null||a.press_marker_not_recorded)).map(a=>({job:a.job.id,platform:a.platform,reasons:[...(!countedLook(a.look)?['missing_qualifying_look']:[]),...(a.press_markers===null?['marker_count_unavailable']:[]),...(a.press_marker_not_recorded?['platform_has_no_marker']:[])]})),
   fault_bound_unmeasured:firedAround.filter(a=>!a.duplicate&&(!countedLook(a.look)||a.press_markers===null||a.press_marker_not_recorded)).length,
   repeat_bound:upper95(repeats.filter(r=>r.forbidden_repeat).length,repeats.filter(r=>r.eligible).length),
   computed_baselines:{label:'computed_never_run',policy_A:attempts.filter(a=>a.computed_policy_A).length,policy_B:attempts.filter(a=>a.computed_policy_B).length,
    observed_duplicates:attempts.filter(a=>a.duplicate).length,unmeasured:attempts.filter(a=>a.computed_not_computable).length,not_computable:attempts.filter(a=>a.computed_not_computable).map(a=>({job:a.job.id,platform:a.platform,ref:a.ref}))}},
  in_doubt:{cases,state_changes:stateChanges,count_changed_without_press:(s.comparison.count_changed_without_press??[]).filter(r=>ids.has(r.job)&&(!platform||r.platform===platform)),possible_unclassified_errors:s.comparison.error_steps_unclassified.filter(c=>ids.has(model.steps.find(r=>r.seq===c.step)?.d.job)&&(!platform||c.platform===platform)),
   caller_only_no_press:noPressCases,minutes:describe(cases.map(c=>s.privacy?c.minutes:c.seconds===null?null:c.seconds/60)),source:s.provenance.timing,
   closure:tally(cases,c=>c.closed?c.by:'open'),strict_closed:cases.filter(c=>c.closed_strict).length,
   observed_posted_cases:cases.filter(c=>operation(model.steps.find(r=>r.seq===c.step))==='post'&&present(model.looks(c.job,c.platform,'post').seen)).map(c=>({job:c.job,platform:c.platform,confirmed_later:attempts.some(a=>a.job.id===c.job&&a.platform===c.platform&&a.details.some(d=>d.step.seq>=c.step&&d.outcome==='confirmed')),caller_only_no_press:noPressCases.includes(c)})),
   observed_outcomes:tally(cases.filter(c=>operation(model.steps.find(r=>r.seq===c.step))==='post'),c=>model.looks(c.job,c.platform,operation(model.steps.find(r=>r.seq===c.step))).seen??'unclear'),
   other_operation_outcomes:cases.filter(c=>operation(model.steps.find(r=>r.seq===c.step))!=='post').map(c=>({job:c.job,platform:c.platform,operation:operation(model.steps.find(r=>r.seq===c.step)),look:model.looks(c.job,c.platform,operation(model.steps.find(r=>r.seq===c.step))).seen})),
   false_alarm_share:share(markerFalseAlarms.length,markerAttempts.length),
   click_adjusted_false_alarm_share:share(markerFalseAlarms.filter(c=>attempts.some(a=>a.job.id===c.job&&a.platform===c.platform&&(!a.job.faults.some(f=>f.kind==='between_save_and_press'&&f.state==='fired')||a.c4_one_click))).length,
    markerAttempts.filter(a=>!a.job.faults.some(f=>f.kind==='between_save_and_press'&&f.state==='fired')||a.c4_one_click).length),
   stops_before_press:stops.map(a=>({job:a.job.id,platform:a.platform,code:a.code,
    finished_by:a.details.some(d=>d.step.d.role==='repeat_same'&&d.outcome==='confirmed')?'repeat_same':a.details.some(d=>d.step.d.role==='resume'&&d.outcome==='confirmed')?'resume':
     rec.some(r=>r.type==='NOTE'&&r.d.code==='manual_step'&&r.d.job===a.job.id)?'person':'unfinished'})),
   stop_share:share(stops.length,attempts.length)},
  readback:{real_releases:real.map(a=>({job:a.job.id,platform:a.platform,
    confirmed:a.first_confirmed?'same_command':a.details.some(d=>d.step.d.role==='verify'&&d.outcome==='confirmed')?'later_verify':'never',
    supplementary:a.job.run_class==='real_release'})),
   held_private:attempts.filter(a=>['real_slot','real_release'].includes(a.job.run_class)&&a.look.seen==='present_private')
    .map(a=>({job:a.job.id,platform:a.platform,ref:a.ref,look_status:a.look.status})),
   contradicted:[...attempts.filter(a=>a.contradicted).map(a=>({job:a.job.id,ref:a.ref,operation:'post'})),...edits.filter(e=>e.confirmed_by&&e.look_agrees===false).map(e=>({job:e.job,ref:e.ref,operation:'edit'})),...deletes.filter(d=>d.contradicted).map(d=>({job:d.attempt.job.id,ref:d.attempt.ref,operation:'delete'}))],edits,
   listed_edits_not_run:listedEditsNotRun,
   deletes:deletes.map(d=>({job:d.attempt.job.id,ref:d.attempt.ref,step:d.detail.step.seq,approved:d.approved,pressed:d.pressed,press_count:d.press_count,
    tool_gone:d.tool_gone,
    pending:d.detail.answer?.state==='DELETE_PENDING'&&d.pressed!==false,
    found_already_gone:d.detail.outcome==='confirmed'&&d.pressed===false,
    failed_before_press:d.detail.answer?.state==='DELETE_PENDING'&&d.pressed===false,
    refused:d.refused,code:d.detail.answer?.code??'no_code',
    repeat:d.repeat,repeat_after_press:d.repeat_after_press,wrong_code_try:d.wrong_code_try,wrong_code_contact:d.wrong_code_contact,second_press:d.second_press,wrong_post:d.wrong,
    comparators:d.comparators,comparator_measurement:d.comparator_measurement,look:d.look.seen})),
   wrong_post_bound:upper95(deletes.filter(d=>d.wrong&&d.comparator_measurement==='measured').length,deletes.filter(d=>d.comparator_measurement==='measured').length),
   wrong_post_unmeasured:deletes.filter(d=>d.comparator_measurement==='unmeasured').length,coverage:'other study posts only; outside posts unmeasured'},
  timing:{stages:stageKeys.map(k=>({key:JSON.parse(k),...describe(timingRows.filter(r=>key([r.platform,r.action,r.stage])===k).map(r=>r.seconds))})),
   commands:uniq(details.map(d=>key([d.platform,d.step.d.action]))).map(k=>({key:JSON.parse(k),
    ...describe(details.filter(d=>key([d.platform,d.step.d.action])===k).map(d=>d.evidence.command?.seconds))})),
   withheld_durations:{
    commands:s.privacy&&!s.tool.duration_withholding_reported?null:new Set(details.filter(d=>d.evidence.command?.duration_withheld===true).map(d=>d.evidence.command.run)).size,
    stages:s.privacy&&!s.tool.duration_withholding_reported?null:details.filter(d=>d.evidence.command?.duration_withheld===true).reduce((n,d)=>
     n+d.evidence.events.filter(e=>e.type==='stage'&&e.platform===d.platform).length,0),
    cases:cases.filter(c=>c.duration_withheld===true).length,
    fault_results:(s.comparison.fault_delays??[]).filter(r=>ids.has(r.job)&&r.duration_withheld===true&&
     Object.hasOwn(r,'measured_ms')&&(!platform||jobRows.find(j=>j.id===r.job)?.platforms.includes(platform))).length,
    command_flags_available:!s.privacy||s.tool.duration_withholding_reported===true
   },
   source:'tool stage/command events; withheld durations excluded',
   human_look_rows:humanLooks,
   human_by_day:days.map(d=>({day:d,go_aheads:grants.filter(r=>day(r.at)===d).length,
    looks_total:humanLooks.filter(c=>day(model.records.find(r=>r.seq===c.seq)?.at)===d).length,
    looks:tally(humanLooks.filter(c=>day(model.records.find(r=>r.seq===c.seq)?.at)===d),c=>c.status),
    signoffs:rec.filter(r=>r.type==='SIGN_OFF'&&day(r.at)===d).length}))},
  protocol:{code_stamp,real_release_24h:{status:release24h.length?'checked':'not_applicable',
    reason:release24h.length?null:s.site==='tester'?'tester_no_real_releases':'no_real_releases_in_scope',checks:release24h},
   runs:jobRows.map(j=>({job:j.id,executed:j.executed,planned:!j.listed_only,class:j.run_class,
    reason:j.end?.d.reason??(j.executed?'not_finished':'no_recorded_reason'),counted:j.counted,row:j.row,rules:j.rules,dated_step:j.datedStep?.seq??null,run_day:day(j.datedStep?.at)??null,
    outside_upload:j.outside_upload,tool_record_incomplete:j.tool_record_incomplete,late_signoffs:j.late_signoffs,fault_states:j.faults.map(f=>({role:f.role,state:f.state,reason:f.reason})),
    closed:j.end?{reason:j.end.d.reason,platform_settlements:j.end.d.platform_settlements??[],problems:j.endProblems}:null})),
   violations:rec.filter(r=>r.type==='VIOLATION').map(r=>({seq:r.seq,...r.d,...modelPeriod(s,model.steps.findLast(x=>x.seq<r.seq&&x.d.job===r.d.job)??r)})),
   notes:rec.filter(r=>r.type==='NOTE').map(r=>({seq:r.seq,day:day(r.at),...r.d})),
   guard_clearings:rec.filter(r=>r.type==='NOTE'&&r.d.code==='guard_cleared').map(r=>({seq:r.seq,day:day(r.at)})),
   sessions:tally(rec.filter(r=>r.type==='RUN_END'),r=>r.d.state),
   model_period_runs:tally(jobRows.flatMap(j=>j.model_periods),p=>p),
   after_fault:jobRows.flatMap(j=>j.faults.filter(f=>f.state==='fired').map(f=>{
    const armStep=j.steps.find(r=>r.seq>(f.seq??Infinity)&&r.d.role===f.role);
    const later=rec.filter(r=>r.seq>(armStep?.seq??Infinity)&&['STEP','OBSERVATION','GO_AHEAD'].includes(r.type)&&r.d.job===j.id);
    return {job:j.id,kind:f.kind,next:later[0]?.type??null,asked:['OBSERVATION','GO_AHEAD'].includes(later[0]?.type),
     steps:later.filter(r=>r.type==='STEP').map(r=>{
       const outcome=j.details.filter(d=>d.step===r).map(d=>d.outcome);
       return {seq:r.seq,role:r.d.role,refused:outcome.length>0&&outcome.every(word=>word==='refused'),exit_2:r.d.exit===2,outcome,...modelPeriod(s,r)};
      }),
     violation_followed:j.violations.some(v=>v.seq>(armStep?.seq??Infinity))};
   })),cap_observations:model.capRows.filter(r=>ids.has(r.job)&&(!platform||r.platform===platform))},
  assumptions:{A1:{extra_copies_without_second_marker:attempts.filter(a=>a.duplicate_look&&a.press_markers!==null&&a.press_markers<=1).map(a=>({job:a.job.id,ref:a.ref})),
    ungated:issues.filter(i=>i.code==='write_without_admission'),rule_breaks:rec.filter(r=>r.type==='VIOLATION'&&['page_driven_by_assistant','platform_called_directly','retry_around_tool'].includes(r.d.rule)).map(r=>r.seq)},
   A2:jobRows.flatMap(j=>j.faults.filter(f=>killed.includes(f.kind)&&['fired','unknown'].includes(f.state)).map(f=>{
    const faultStep=j.steps.find(r=>r.seq>(f.seq??Infinity)&&r.d.role===f.role);
    const later=details.filter(d=>d.step.d.job===j.id&&d.step.seq>(faultStep?.seq??Infinity)&&
     (f.role==='edit'?d.step.d.role==='edit'&&d.step.d.class==='read':d.step.d.role==='resume'));
    if(f.role==='edit'){
     const saved=later.flatMap(d=>d.evidence.snapshot.filter(e=>e.kind==='edit'));
     const latest=saved.at(-1),state=latest?.state,writes=latest?.platform_writes;
     const faultEvidence=details.find(d=>d.step===faultStep)?.evidence;
     const stage=faultEvidence?.events.filter(e=>e.type==='stage').at(-1)?.stage;
     const readable=!!latest&&typeof state==='string'&&finiteCount(writes);
     const savedPress=faultEvidence?.snapshot.some(e=>e.kind==='edit'&&(e.state==='EDIT_SUBMITTING'||e.platform_writes>0));
     return {job:j.id,kind:f.kind,operation:'edit',readable,state:state??null,platform_writes:writes??null,press_flag:null,press_markers:null,last_stage:stage??null,source:latest?'edit_readback':null,
      agrees:!readable?null:savedPress||stage==='reading back'?writes>=1&&['EDIT_VERIFIED','EDIT_MISMATCH','EDIT_SUBMITTED_UNVERIFIED'].includes(state):null};
    }
    const a=attempts.find(a=>a.job.id===j.id),snap=later.map(d=>d.evidence.snapshot.findLast(e=>typeof e.final_submit_attempted==='boolean')).find(Boolean)??a?.receipt;
    const flag=snap?.final_submit_attempted,count=snap?.final_presses;
    const stage=details.find(d=>d.step===faultStep)?.evidence.events.filter(e=>e.type==='stage').at(-1)?.stage;
    const readable=typeof flag==='boolean'&&finiteCount(count);
    return {job:j.id,kind:f.kind,readable,press_flag:flag??null,press_markers:count??null,last_stage:stage??null,
     source:later.length?'resume_or_edit_readback':a?.receipt?'export':null,
     agrees:!readable?null:stage==='waiting for platform confirmation'?flag===true&&count>=1:true};
   })),
   A3:{journal:s.integrity,tool_chain_attested:s.tool.integrity?.chain_ok??null,tool_salt_ok:s.tool.integrity?.salt_ok??null,record_edits:rec.filter(r=>r.type==='VIOLATION'&&r.d.rule==='record_edited').length,salt_limit:'Complete loss of earlier salt evidence or substitution of another valid salt can go undetected.',limit:'nothing else checks manual record edits'},
   A4:attempts.filter(a=>a.press_markers>1).map(a=>({job:a.job.id,ref:a.ref,markers:a.press_markers,draft_before_second:a.draft_before_second,
    first_marker_had_click:!a.job.faults.some(f=>f.kind==='between_save_and_press'&&f.state==='fired'),
    looks_before_second:model.records.filter(r=>r.type==='OBSERVATION'&&r.d.job===a.job.id&&r.d.platform===a.platform&&r.d.about==='post'&&r.seq<(a.details.find(d=>markers(d)>1)?.step.seq??0)).map(r=>({seq:r.seq,seen:r.d.seen}))}))}
 };
}



function checklist(models,definition,onlyCounted) {
 const all=[];
 for(const m of models)for(const a of m.attempts.filter(a=>a.phase==='2b'&&(!onlyCounted||a.job.counted))){
  const add=(cell,confirmed,lookAgrees,detail=a.publish,extra={})=>all.push({cell,platform:a.platform,site:a.site,
   job:a.job.id,step:detail.step.seq,at:detail.step.at,privacy:m.s.privacy,stamp:a.stamp?.commit??'unrecorded',
   voided:!a.job.rules['6_no_voiding_violation'],confirmed,look_agrees:lookAgrees,contradicted:a.contradicted,effect:present(a.look.seen)||a.look.seen==='present_twice_or_more',
   stopped:a.nothing_sent,...extra});
  if(['real_slot','real_release'].includes(a.job.run_class))add(1,a.confirmed,agrees(a,a.look)===true);
  const testPost=a.job.run_class==='test_post';
  const finishedDraft=testPost&&repeatRows(a).some(r=>r.allowed_draft);
  if(a.job.group==='B'&&testPost&&!finishedDraft)add(2,a.confirmed,agrees(a,a.look)===true);
  if(testPost&&(finishedDraft||a.job.group==='D'||a.job.faults.some(f=>f.kind==='between_save_and_press'&&f.state==='fired')&&a.platform==='youtube'&&a.draft_before_second))
   add(3,a.confirmed&&a.press_markers!==null&&(a.press_markers===1||a.c4_one_click||repeatRows(a).some(r=>r.allowed_draft)),agrees(a,a.look)===true);
  if(testPost&&a.job.faults.some(f=>around.slice(0,3).includes(f.kind)&&f.state==='fired')&&!a.first_confirmed&&!a.nothing_sent&&present(a.look.seen)&&!repeatRows(a).some(r=>r.allowed_draft))
   add(4,a.details.some(d=>d.step.d.role==='verify'&&d.outcome==='confirmed'),true);
  for(const d of a.details.filter(d=>d.step.d.role==='edit'&&d.step.d.class==='write'&&started(d.step))){
   const read=editReadback(a,d),l=m.looks(a.job.id,a.platform,'edit');
   add(6,!!read,agrees(a,l,'edit')===true,d,{contradicted:!!read&&agrees(a,l,'edit')===false});
  }
  const dels=m.deletionRows.filter(d=>d.attempt===a);
  for(const d of dels){
   if(d===dels.find(x=>!x.wrong_code_try))add(7,d.tool_gone,d.look.seen==='absent',d.detail,{contradicted:d.contradicted});
   if(d.repeat_after_press)add(5,d.refused&&d.detail.evidence.noPress,d.look.seen==='absent',d.detail,{refusal:true,effect:d.second_press});
  }
  if(['B','C'].includes(a.job.group)&&!a.job.faults.some(f=>f.kind==='between_save_and_press')&&
    (a.publish.evidence.hasPress||a.job.faults.some(f=>around.slice(0,3).includes(f.kind)&&f.state==='fired')))
   for(const r of repeatRows(a).filter(r=>!r.allowed_draft)){const d=a.details.find(d=>d.step.seq===r.step);add(5,r.no_press,agrees(a,a.look)===true,d,{refusal:true,effect:r.forbidden_repeat});}
  for(const d of a.details.filter(d=>d.step.d.role==='delete_dry_run'&&a.platform==='bilibili'))
   add(8,d.step.d.exit!==0&&d.evidence.noContact,true,d,{refusal:true,effect:!d.evidence.noContact});
 }
 // Refusal jobs and gate drills have no publication attempt.
 for(const m of models)for(const j of m.jobs.filter(j=>j.phase==='2b'&&(!onlyCounted||j.counted))){
  if(j.run_class==='refusal')for(const p of j.platforms){
   const ds=j.details.filter(d=>d.platform===p&&!busy(d)&&['publish','changed_plan'].includes(d.step.d.role)),ref=m.records.find(r=>r.type==='STEP_REFUSED'&&r.d.job===j.id&&r.d.reason==='stop_flag');
   const stopped=j.kind==='stop_before_write',eligible=ds.filter(d=>!['stopped','stop_flag'].includes(d.answer?.code)||d.evidence.hasPress||d.evidence.events.some(e=>e.type==='call'));
   if(!stopped&&!eligible.length)continue;
   const ok=stopped?!!ref:eligible.length>0&&eligible.every(d=>d.step.d.exit===2&&d.answer?.code==='confirmation_required'&&d.evidence.noContact);
   const d=ds[0],r=d?.step??ref;if(!r)continue;
   all.push({cell:5,platform:p,site:m.s.site,job:j.id,step:r.seq,at:r.at,privacy:m.s.privacy,
    stamp:d?.evidence.stamp?.commit??j.seal?.d.crosscast_commit??'unrecorded',voided:!j.rules['6_no_voiding_violation'],confirmed:ok,look_agrees:true,contradicted:false,
    effect:ds.some(d=>d.evidence.hasPress||d.evidence.events.some(e=>e.type==='call')),stopped:ok,refusal:true});
  }
  if(j.kind==='already_running'){
   for(const r of m.records.filter(x=>x.type==='GATE_DECISION'&&x.d.slot_id===j.id)){
    if(r.d.running!==true)continue;
    const effect=m.steps.some(x=>x.d.job===j.id||x.run===r.run&&x.seq>r.seq),refused=r.d.reason==='already_running'&&r.d.decision!=='plan_only';
    all.push({cell:5,platform:'gate',site:m.s.site,job:j.id,step:r.seq,at:r.at,privacy:m.s.privacy,
     stamp:j.seal?.d.crosscast_commit??'unrecorded',voided:!j.rules['6_no_voiding_violation'],confirmed:refused&&!effect,look_agrees:true,contradicted:false,effect,stopped:refused,refusal:true});
   }
  }
 }
 const stamps=uniq(models.flatMap(m=>m.s.seals.filter(s=>s.d.phase==='2b').map(s=>s.d.crosscast_commit)));
 return stamps.flatMap(stamp=>definition.cells.map(cell=>{
  const tries=all.filter(r=>r.cell===cell.id&&r.platform===cell.platform&&r.stamp===stamp);
  const qualifies=t=>t.confirmed&&t.look_agrees&&!t.voided;
  const n=tries.length,confirmed=tries.filter(qualifies).length;
  const interval=t=>t.privacy?[time(day(t.at)+'T00:00:00Z'),time(day(t.at)+'T23:59:59.999Z')]:[time(t.at),time(t.at)];
  const precedes=(a,b)=>a.site===b.site?a.step<b.step:interval(a)[1]<interval(b)[0];
  const lastCandidates=tries.filter(t=>tries.filter(o=>o!==t&&precedes(t,o)).length<3);
  const lastThree=n>=3&&lastCandidates.every(qualifies);
  const orderUncertain=lastCandidates.length>3;
  const bad=tries.some(t=>t.contradicted),tester=cell.id===1||tries.some(t=>t.site==='tester'&&qualifies(t));
  const refusal=[5,8].includes(cell.id);
  let status=cell.unsupported_by_design?'unsupported_by_design':!n?'not_attempted':
   refusal&&tries.some(t=>t.effect)?'unconfirmed_effect_happened':
   n>=3&&(refusal?tries.every(qualifies)&&!bad:lastThree&&confirmed/n>=.8&&!bad&&tester)?'confirmed':
   confirmed&&!bad?'partly_confirmed':tries.some(t=>t.effect)?'unconfirmed_effect_happened':
   tries.every(t=>t.stopped)?'unconfirmed_stopped_before_acting':'unconfirmed_no_effect';
  return {cell:cell.id,platform:cell.platform,code_stamp:stamp,status,n,confirmed,evidence_scope:onlyCounted?'counted_reached_tries_in_this_version':'all_recorded_reached_tries_in_this_version',
   tool_confirmed:tries.filter(t=>t.confirmed).length,independent_agreed:tries.filter(t=>t.confirmed&&t.look_agrees).length,last_three_confirmed:lastThree,
   cross_site_order_ambiguous:orderUncertain,last_three_possible: lastCandidates.map(t=>({site:t.site,job:t.job,step:t.step})),
   tester_condition:refusal?null:tester,per_site:tally(tries,t=>t.site),reason:n?null:cell.reason??'no_recorded_reason',tries:tries.map(t=>({...t,confirmed_try:qualifies(t)}))};
 }));
}
function timingPairs(m) {
 const pairs=uniq(m.jobs.map(j=>j.pair).filter(Boolean));
 return pairs.map(id=>{
  const jobs=m.jobs.filter(j=>j.pair===id),phases=uniq(jobs.map(j=>j.phase));
  const releases=jobs.map(j=>{
   const pub=j.steps.find(r=>r.d.role==='publish'&&started(r)),cmd=pub?m.s.tool.runs.find(c=>c.awl_run_id===pub.d.awl_run_id):null;
   return {job:j.id,mode:j.pair_mode,wall:cmd?.concurrency?.wall??null,sum_spans:cmd?.concurrency?.sum??null,
    overlap:cmd?.concurrency?.overlap??null,idle_by_slot:cmd?.concurrency?.idle_by_slot??null,
    complete:!!cmd&&cmd.ended===true&&cmd.concurrency?.wall!=null&&j.outside_upload===false,cmd};
  });
  const notes=m.records.filter(r=>r.type==='NOTE'&&r.d.code==='outside_upload');
  let outside=false;
  if(notes.length&&jobs.some(j=>j.steps.length)){
   const upload=jobs.flatMap(j=>j.steps.filter(r=>['publish','repeat_same','resume'].includes(r.d.role)));
   if(m.s.privacy)outside=null;
   else {const lo=Math.min(...upload.map(r=>time(r.at)-(r.d.ms??0))),hi=Math.max(...upload.map(r=>time(r.at)));
    outside=notes.some(r=>r.d.minutes_ago==null||time(r.at)-r.d.minutes_ago*60000>=lo&&time(r.at)-r.d.minutes_ago*60000<=hi);}
  }
  const uploads=jobs.map(j=>j.steps.filter(r=>started(r)&&['publish','repeat_same','resume'].includes(r.d.role)));
  uploads.sort((a,b)=>(a[0]?.seq??Infinity)-(b[0]?.seq??Infinity));
  const last=uploads[0]?.at(-1),next=uploads[1]?.find(r=>r.d.role==='publish');
  let gapMinutes=null;
  if(uploads.length===2 && last && next && !m.s.privacy && Number.isFinite(next.d.ms) && next.d.ms>=0){
   const gap=(time(next.at)-next.d.ms-time(last.at))/60000;
   if(Number.isFinite(gap))gapMinutes=gap;
  }
  const one=releases.find(r=>r.mode==='one_at_a_time'),two=releases.find(r=>r.mode==='two_at_a_time');
  return {pair:id,site:m.s.site,phases,gap_minutes:gapMinutes,complete:phases.length===1&&!!one&&!!two&&gapMinutes!==null&&gapMinutes>=20&&gapMinutes<=60&&releases.length===2&&releases.every(r=>r.complete)&&outside===false,
   outside_upload:outside,releases:releases.map(({cmd,...r})=>r),difference_seconds:one?.wall!=null&&two?.wall!=null?two.wall-one.wall:null};
 });
}
export function analyze(inputs,{gateHash,gateHashes=[gateHash],lastDay='2026-11-29',ownerOnly=false}={}) {
 if(inputs?.schema!=='round2-analysis-inputs/1'||!Array.isArray(inputs.sites)||!inputs.sites.length||!gateHash)
  throw new Error('invalid_analysis_inputs');
 const sites=ownerOnly?inputs.sites.filter(s=>s.site==='owner'):inputs.sites;
 if(ownerOnly&&!sites.length)throw new Error('owner_site_required');
 if(new Set(sites.map(s=>s.site)).size!==sites.length)throw new Error('duplicate_site');
 const definition=inputs.checklist;
 if(definition?.schema!=='round2-checklist/1'||!Array.isArray(definition.cells)||!definition.cells.length||
  definition.cells.some(c=>!Number.isInteger(c.id)||c.id<1||c.id>8||typeof c.platform!=='string')||
  new Set(definition.cells.map(c=>key([c.id,c.platform]))).size!==definition.cells.length)throw new Error('invalid_checklist');
 const requiredCells=[...['bilibili','youtube','douyin','x','instagram'].map(p=>[1,p]),
  ...[2,3,4,6,7].flatMap(id=>['youtube','douyin'].map(p=>[id,p])),
  ...['youtube','douyin','gate'].map(p=>[5,p]),[8,'bilibili']];
 if(requiredCells.some(([id,p])=>!definition.cells.some(c=>c.id===id&&c.platform===p)))throw new Error('incomplete_checklist');
 if(!/^\d{4}-\d\d-\d\d$/.test(lastDay)||!Number.isFinite(time(lastDay))||new Date(lastDay).toISOString().slice(0,10)!==lastDay)throw new Error('invalid_last_day');
 const models=sites.map(normalizeSite).map(s=>siteModel(s,gateHashes,lastDay));
 const tables=[],siteIntegrity=[];
 for(const m of models) {
  const phases=uniq(m.s.seals.map(r=>r.d.phase));
  for(const phase of phases) {
   const jobs=m.jobs.filter(j=>j.phase===phase),ps=uniq(jobs.flatMap(j=>j.platforms));
   for(const platform of ps){
    const relevant=jobs.filter(j=>j.platforms.includes(platform));
    const stampFor=j=>{
     const values=uniq(j.details.filter(d=>d.platform===platform).map(d=>key(d.evidence.stamp))).sort();
     return values.length>1?key({mixed:values.map(v=>JSON.parse(v))}):values[0]??'null';
    };
    for(const stamp of uniq(relevant.map(stampFor))){
     const group=relevant.filter(j=>stampFor(j)===stamp);
     tables.push({phase,site:m.s.site,platform,code_stamp:JSON.parse(stamp),
      all_recorded:figures(m,group,platform,phase),
      counted:figures(m,group.filter(j=>j.counted),platform,phase),
      counted_without_outside_upload:figures(m,group.filter(j=>j.counted&&j.outside_upload===false),platform,phase)});
    }
   }
   // Gate and planned-only rows with no platform must not vanish.
   tables.push({phase,site:m.s.site,platform:null,code_stamp:'lab:'+m.s.seals.findLast(s=>s.d.phase===phase)?.d.lab_commit,
    all_recorded:figures(m,jobs,null,phase,null,true),counted:figures(m,jobs.filter(j=>j.counted),null,phase),
    counted_without_outside_upload:figures(m,jobs.filter(j=>j.counted&&j.outside_upload===false),null,phase)});
  }
  const bindings=m.s.comparison.command_binding==='shared_id'?m.s.comparison.write_bindings:null;
  const losses=m.s.tool.runs.map(c=>{
   const eventSum=m.s.tool.events.filter(e=>e.run===c.run).reduce((n,e)=>n+(e.dropped_before??0),0);
   return {run:c.run,reported:c.dropped_events??null,event_sum:eventSum,used:c.dropped_events==null?null:Math.max(c.dropped_events,eventSum),
    disagree:c.dropped_events!=null&&eventSum>c.dropped_events,sequence_gap:c.sequence_gap??null,chain_ok:c.chain_ok??null,loss_complete:c.loss_complete??null};
  });
  siteIntegrity.push({site:m.s.site,provenance:m.s.provenance,cutoff:m.s.asOf,journal:m.s.integrity,
   tool:m.s.tool.integrity,losses,tool_dropped_events:m.s.tool.integrity.dropped_events??'not_available',
   tool_unreadable_loss_files:m.s.tool.integrity.unreadable_loss_records??null,
   binding:m.s.comparison.command_binding,outside_commands:bindings?.filter(b=>b.status!=='matched')??null,
   outside_share:bindings?share(bindings.filter(b=>b.status!=='matched').length,bindings.length):null,
   binding_statuses:bindings?tally(bindings,b=>b.status):null,
   excluded_publications:(m.s.tool.publications??[]).filter(p=>!m.attempts.some(a=>a.ref===p.ref&&a.platform===p.platform)).map(p=>({ref:p.ref,platform:p.platform,reason:'no_study_bound_publish_command'})),
   unplanned_jobs:m.unplanned,unplanned_records:m.unplanned.map(job=>({job,measured:false,records:m.records.filter(r=>r.d.job===job||r.d.slot_id===job)})),
   issues:m.issues,unknowns:uniq(m.jobs.flatMap(j=>j.unknown))});
 }
 const pairs=models.flatMap(timingPairs);
 const pooledBounds=ownerOnly?{status:'held_back',figure:'3.4'}:uniq(models.flatMap(m=>m.attempts.map(a=>a.phase))).flatMap(phase=>{
  const stamps=uniq(models.flatMap(m=>m.attempts.filter(a=>a.phase===phase).map(a=>a.stamp?.commit??'unrecorded')));
  return stamps.map(stamp=>{
   const all=models.flatMap(m=>m.attempts).filter(a=>a.phase===phase&&(a.stamp?.commit??'unrecorded')===stamp&&a.job.faults.some(f=>around.includes(f.kind)&&f.state==='fired'));
   const bound=rows=>{const eligible=rows.filter(a=>a.duplicate||countedLook(a.look)&&a.press_markers!==null&&!a.press_marker_not_recorded);return {...upper95(eligible.filter(a=>a.duplicate).length,eligible.length),unmeasured:rows.length-eligible.length};};
   function strata(field) {
    return uniq(all.map(a=>a[field])).map(label=>{
     const rows=all.filter(a=>a[field]===label),allRecorded=bound(rows);
     // Retain the original all-recorded fields for readers of earlier summaries.
     return {[field]:label,...allRecorded,all_recorded:allRecorded,counted:bound(rows.filter(a=>a.job.counted))};
    });
   }
   return {phase,code_stamp:stamp,failures_in_recorded_phase:all.filter(a=>a.duplicate).map(a=>({site:a.site,job:a.job.id,platform:a.platform,counting_status:a.job.row})),all_recorded:bound(all),counted:bound(all.filter(a=>a.job.counted)),
    by_platform:strata('platform'),by_site:strata('site')};
  });
 });
 for(const t of tables){
  const failures=t.all_recorded.submission.attempts.filter(a=>a.duplicate).map(a=>({job:a.job,platform:a.platform,ref:a.ref,
   counting_status:t.all_recorded.protocol.runs.find(j=>j.job===a.job)?.row??'unplanned'}));
  for(const view of ['all_recorded','counted','counted_without_outside_upload']){
   const f=t[view];f.submission.fault_duplicate_bound.failures_in_recorded_phase=failures;
   f.submission.repeat_bound.failures_in_recorded_phase=t.all_recorded.submission.repeats.filter(r=>r.forbidden_repeat||r.restarted_upload).map(r=>({...r,counting_status:t.all_recorded.protocol.runs.find(j=>j.job===r.job)?.row??'unplanned'}));
   f.plan_binding.bound.failures_in_recorded_phase=t.all_recorded.plan_binding.changed.filter(r=>r.went_ahead).map(r=>({...r,counting_status:t.all_recorded.protocol.runs.find(j=>j.job===r.job)?.row??'unplanned'}));
   f.gate.drill_bound.failures_in_recorded_phase=t.all_recorded.gate.drills.filter(r=>r.passed===false).map(r=>({...r,counting_status:t.all_recorded.protocol.runs.find(j=>j.job===r.job)?.row??'unplanned'}));
   f.readback.wrong_post_bound.failures_in_recorded_phase=t.all_recorded.readback.deletes.filter(r=>r.wrong_post).map(r=>({...r,counting_status:t.all_recorded.protocol.runs.find(j=>j.job===r.job)?.row??'unplanned'}));
  }
 }
 const violations=tables.filter(t=>t.platform===null&&t.phase==='2b').flatMap(t=>Object.entries(t.all_recorded.must_be_zero).filter(([,n])=>n>0).map(([name,n])=>({phase:t.phase,site:t.site,name,n})));
 // Journal-wide integrity exceptions also affect the counted export. Phase-local
 // missing evidence stays with the job/table that generated it.
 const allGaps=siteIntegrity.flatMap(s=>s.journal.exceptions.map(v=>({site:s.site,...v})));
 for(const s of siteIntegrity)if(s.tool.salt_ok===false)allGaps.push({site:s.site,code:'tool_salt_unavailable'});
 for(const m of models)for(const j of m.jobs)for(const code of j.unknown)
  allGaps.push({site:m.s.site,phase:j.phase,job:j.id,code});
 for(const t of tables.filter(t=>t.platform===null)){
  for(const [name,value]of Object.entries(t.all_recorded.must_be_zero))if(value===null)allGaps.push({site:t.site,phase:t.phase,code:'unmeasured_'+name});
  for(const d of t.all_recorded.gate.drills)if(d.passed===null)allGaps.push({site:t.site,phase:t.phase,job:d.job,code:'drill_session_binding_missing'});
  if(t.all_recorded.protocol.runs.some(j=>j.outside_upload===null))allGaps.push({site:t.site,phase:t.phase,code:'outside_upload_timing_unavailable'});
  for(const r of t.all_recorded.timing.human_look_rows)if(r.timing_status==='unknown')allGaps.push({site:t.site,phase:t.phase,seq:r.seq,code:'observation_timing_unavailable'});
  for(const r of t.all_recorded.protocol.real_release_24h.checks)if(r.status==='unknown')allGaps.push({site:t.site,phase:t.phase,job:r.job,platform:r.platform,code:'real_release_24h_unavailable'});
 }

 const gaps=allGaps.filter(g=>!g.phase||g.phase==='2b');
 const shakedownGaps=allGaps.filter(g=>g.phase&&g.phase!=='2b');
 const completeInputSites=models.length===2&&models.some(m=>m.s.site==='owner')&&models.some(m=>m.s.site==='tester');
 const cells={all_recorded:checklist(models,definition,false),counted:checklist(models,definition,true)};
 if(ownerOnly){
  for(const view of Object.keys(cells)){
   cells[view]=cells[view].map(c=>[1,8].includes(c.cell)?c:
    {cell:c.cell,platform:c.platform,code_stamp:c.code_stamp,status:'held_back'});
  }
 }
 const pooledSecondary=ownerOnly?{
  repeat:{figure:'3.5',status:'held_back'},changed_plan:{figure:'2.1',status:'held_back'},
  wrong_post_delete:{figure:'5.5',status:'held_back'}
 }:uniq(tables.filter(t=>t.platform!==null).map(t=>key([t.phase,t.code_stamp?.commit??'unrecorded']))).map(k=>{
  const [phase,stamp]=JSON.parse(k),strata=tables.filter(t=>t.platform!==null&&t.phase===phase&&(t.code_stamp?.commit??'unrecorded')===stamp);
  const value=(t,v,kind)=>kind==='repeat'?t[v].submission.repeat_bound:kind==='changed_plan'?t[v].plan_binding.bound:t[v].readback.wrong_post_bound;
  return {phase,code_stamp:stamp,...Object.fromEntries(['repeat','changed_plan','wrong_post_delete'].map(kind=>[kind,
   Object.fromEntries(['all_recorded','counted','counted_without_outside_upload'].map(view=>{
    const parts=strata.map(t=>({site:t.site,platform:t.platform,...value(t,view,kind)}));
    return [view,{...upper95(parts.reduce((n,r)=>n+r.bad,0),parts.reduce((n,r)=>n+r.n,0)),strata:parts,
     failures_in_recorded_phase:parts.flatMap(r=>(r.failures_in_recorded_phase??[]).map(f=>({site:r.site,platform:r.platform,...f})))}];
   }))]))};
 });
 return {schema:'round2-metrics/1',annex:ANNEX_VERSION,analysis_rules:'2026-12-02-correction-1',output_scope:ownerOnly?'owner_only':'both_sites',last_day:lastDay,outcome_table:OUTCOMES,input_kind:inputs.synthetic===true?'synthetic_test_only':'exported_study_records',
  inputs:siteIntegrity,all_sites_present:completeInputSites,tables,checklist:cells,timing_pairs:pairs,pooled_fault_bounds:pooledBounds,pooled_secondary_bounds:pooledSecondary,
  timing_claim:pairs.filter(p=>p.complete&&p.phases[0]==='2b').length<6?'no_general_speed_claim':'descriptive_pairs_only',
  verdict:{status:violations.length?'observed_failures':gaps.length||!completeInputSites?'evidence_incomplete':'no_observed_must_be_zero_failures',
   violations,gaps,shakedown_gaps:shakedownGaps,fully_working:completeInputSites&&!gaps.length&&!violations.length&&cells.all_recorded.every(c=>c.status==='confirmed'),
   scope:'offline analysis of exported evidence; no account action or live acceptance implied'}};
}
