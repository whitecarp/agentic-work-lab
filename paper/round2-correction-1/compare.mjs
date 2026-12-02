import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../../',import.meta.url));
const correctedDir='data/round2-correction-1';
const names=['round2_owner_metrics_summary.json','round2_metrics_summary.json'];
const missing=Symbol('absent');
const printable=value=>value===missing?{absent:true}:value;
const has=(value,key)=>Object.hasOwn(value,key)?value[key]:missing;
const kind=value=>Array.isArray(value)?'array':value!==null&&typeof value==='object'?'object':'value';
const view=String.raw`^\$\.tables\[\d+\]\.(?:all_recorded|counted|counted_without_outside_upload)\.`;
const allowed=[
 new RegExp(view+String.raw`must_be_zero\.code_stamp_mismatches$`),
 new RegExp(view+String.raw`protocol\.code_stamp(?:$|[.\[])`),
 new RegExp(view+String.raw`submission\.attempts\[\d+\]\.upload_commands$`),
 new RegExp(view+String.raw`protocol\.after_fault\[\d+\]\.steps\[\d+\]\.(?:refused|exit_2|outcome(?:\[\d+\])?)$`)
];

function compare(before,after) {
 const differences=[];
 function difference(at,a,b,stampViolation=false){
  if(at!=='$.analysis_rules'&&!allowed.some(pattern=>pattern.test(at))&&!stampViolation){
   throw new Error('Unexpected difference at '+at);
  }
  differences.push({path:at,frozen:printable(a),corrected:printable(b)});
 }
 const isStamp=row=>row?.name==='code_stamp_mismatches';
 const sameGroup=(a,b)=>a?.phase===b?.phase&&a?.site===b?.site;
 function violations(a,b){
  let i=0,j=0;
  while(i<a.length||j<b.length){
   const at='$.verdict.violations['+j+']',left=a[i],right=b[j];
   if(isStamp(left)&&!b.some(row=>isStamp(row)&&sameGroup(row,left))){
    difference('$.verdict.violations['+i+']',left,missing,true);i++;continue;
   }
   if(isStamp(right)&&!a.some(row=>isStamp(row)&&sameGroup(row,right))){
    difference(at,missing,right,true);j++;continue;
   }
   if(isStamp(left)&&isStamp(right)&&sameGroup(left,right)){
    for(const key of new Set([...Object.keys(left),...Object.keys(right)])){
     if(key==='n'&&left.n!==right.n)difference(at+'.n',has(left,key),has(right,key),true);
     else walk(property(at,key),has(left,key),has(right,key));
    }
   }else walk(at,has(a,i),has(b,j));
   i++;j++;
  }
 }
 function property(at,key){
  return /^[A-Za-z_][A-Za-z_0-9]*$/.test(key)?at+'.'+key:at+'['+JSON.stringify(key)+']';
 }
 function walk(at,a,b){
  if(a===b)return;
  if(kind(a)!==kind(b)||kind(a)==='value'){difference(at,a,b);return;}
  if(kind(a)==='array'){
   if(at==='$.verdict.violations'){violations(a,b);return;}
   for(let i=0;i<Math.max(a.length,b.length);i++)walk(at+'['+i+']',has(a,i),has(b,i));
  }else{
   for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(property(at,k),has(a,k),has(b,k));
  }
 }
 walk('$',before,after);
 return differences;
}

function source(relative){
 const bytes=fs.readFileSync(path.join(root,relative));
 return {info:{path:relative,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')},
  value:JSON.parse(bytes.toString('utf8'))};
}

try{
 const mode=process.argv[2];
 if(process.argv.length!==3||!['--check','--write'].includes(mode))throw new Error('Pass --check or --write');
 const outputs=names.map(name=>{
  const frozen=source('data/round2/analysis/'+name),corrected=source(correctedDir+'/'+name);
  let differences;
  try{differences=compare(frozen.value,corrected.value);}catch(error){throw new Error(name+' — '+error.message);}
  return {frozen:frozen.info,corrected:corrected.info,differing_values:differences.length,differences};
 });
 const text=JSON.stringify({outputs},null,2)+'\n',file=path.join(root,correctedDir,'differences.json');
 if(mode==='--write')fs.writeFileSync(file,text);
 else if(!fs.readFileSync(file).equals(Buffer.from(text)))throw new Error('differences.json differs');
 console.log(mode==='--write'?'differences_written':'differences_match');
}catch(error){
 console.error(error.message);process.exitCode=1;
}
