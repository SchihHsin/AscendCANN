import test from 'node:test'
import assert from 'node:assert/strict'
import {base,isServing,fromHash,hash,hasEnvironment,matchesQuick,throughputSplit} from '../src/servingState.js'
import {models,versions,makeRuns,allSoc,frontier,csv} from '../src/metrics.js'

test('the leaderboard is the default and only serving URLs populate the chart',()=>{
  for(const url of ['','#leaderboard','#leaderboard&sort=score','#serving-other']) {
    assert.equal(isServing(url),false)
    assert.deepEqual(fromHash(url),base)
  }
  assert.equal(hash(base),'#serving')
  assert.equal(isServing('#serving'),true)
  const old=fromHash('#serving&soc=Ascend950DT+9584&run=asc-128-9584&model=DeepSeek+V4.1+Flash')
  assert.equal(old.model,models[1])
  assert.equal(old.soc,'Ascend950DT 9584')
  assert.equal(old.run,'asc-128-9584')
  assert.deepEqual(fromHash(hash(old)),old)
})

test('shared comparison restores visible variants, multi-load choices, axes and view',()=>{
  const s={...base,view:'table',soc:allSoc,vendor:'ascend',engine:'vLLM',loads:[64,128],
    hide:['asc-9574'],x:'concurrency',y:'ttft99',run:'asc-64-9584',best:true}
  assert.deepEqual(fromHash(hash(s)),s)
  const invalid=fromHash('#serving&vendor=unknown&engine=none&loads=7,128,128,16,0')
  assert.deepEqual(invalid,{...base,loads:[16,128]})
})

test('quick filters are intersected before best-point selection and CSV export',()=>{
  const runs=makeRuns(models[0],versions[0],allSoc)
  const subset=s=>runs.filter(r=>hasEnvironment(r,s)&&matchesQuick(r,s))
  const nvidia={...base,vendor:'nvidia'}
  const vllm={...nvidia,engine:'vLLM'}
  assert.equal(subset(base).length,56)
  assert.equal(subset(nvidia).length,16)
  assert.equal(subset(vllm).length,8)
  const pair=subset({...vllm,loads:[64,128]})
  assert.deepEqual(pair.map(r=>r.id),['nv-64','nv-128'])
  assert.equal(csv(pair).split('\r\n').length,3)
  assert.deepEqual(frontier(pair,'concurrency','rate'),pair)
  assert.equal(subset({...vllm,precision:['C8']}).length,0)
  assert.equal(subset({...base,engine:'Dynamo-vLLM',platform:'A5'}).length,0)
})

test('throughput split uses per-card counts, excludes missing and zero totals',()=>{
  assert.deepEqual(throughputSplit({inputRate:8800,rate:550}),{input:94.1,output:5.9})
  assert.deepEqual(throughputSplit({inputRate:0,rate:12}),{input:0,output:100})
  for(const rate of [undefined,null,0,-1,NaN]) assert.equal(throughputSplit({inputRate:0,rate}),null)
})

test('an explicit click on the example run can be shared separately from an untouched graph',()=>{
  assert.equal(fromHash('#serving').run,'')
  assert.equal(hash({...base,run:'asc-128'}),'#serving&run=asc-128')
  assert.equal(fromHash('#serving&run=asc-128').run,'asc-128')
})
