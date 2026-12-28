import test from 'node:test'
import assert from 'node:assert/strict'
import {variantId,variantKeys,stroke,isHidden,models,versions,socVersions,allSoc,makeRuns,normalize,frontier,axes,xKeys,yKeys,csv,title} from '../src/metrics.js'
import {makeTimeline} from '../src/timeline.js'

test('dropdown options follow the reference order and units',()=>{
  assert.deepEqual(models,['Kimi K3.1 Pro','DeepSeek-V4.1-Flash','Kimi K3'])
  assert.deepEqual([allSoc,...socVersions],['全部类型','Ascend950DT 9591','Ascend950DT 9582','Ascend950DT 9584','Ascend950DT 9572','Ascend950DT 9574'])
  assert.deepEqual(xKeys.map(title),['P90 交互性 (tok/s/用户)','中位 TTFT (s)','P99 TTFT (s)','并发数'])
  assert.deepEqual(yKeys.map(title),['输出吞吐/卡 (tok/s/卡)','总吞吐/卡 (tok/s/卡)','输入吞吐/卡 (tok/s/卡)',
    '中位 TTFT (s)','P99 TTFT (s)','中位 TPOT (s)','P99 TPOT (s)','中位 E2E 延迟 (s)'])
})

test('per-card input plus output equals total and unknown values stay unknown',()=>{
  const m={input_token_throughput:2400,output_token_throughput:800}
  const r=normalize(m,8)
  assert.equal(r.inputRate,300)
  assert.equal(r.totalRate,400)
  assert.equal(r.inputRate+r.rate,r.totalRate)
  assert.equal(normalize(m,0).totalRate,null)
  assert.equal(normalize({output_token_throughput:800},8).totalRate,null)
  assert.equal(normalize({input_token_throughput:0,output_token_throughput:800},8).totalRate,100)
  assert.equal(normalize({tpot_ms_per_token:{p90:40}}).tpot99,null)
})

test('version sweeps keep comparisons fixed and export the selected SoC and measurements',()=>{
  const all=makeRuns(models[2],versions[0],allSoc)
  assert.equal(all.length,56)
  assert.equal(new Set(all.map(r=>r.id)).size,56)
  const comparison=all.filter(r=>r.chip==='B300')
  assert.equal(comparison.length,16)
  for(const soc of socVersions){
    const selected=makeRuns(models[2],versions[0],soc)
    const asc=selected.filter(r=>r.key==='asc')
    assert.equal(asc.length,8)
    assert.deepEqual(selected.filter(r=>r.chip==='B300'),comparison)
    assert.deepEqual(asc.map(r=>r.id),all.filter(r=>r.soc===soc).map(r=>r.id))
    const exported=csv(asc)
    assert.ok(exported.includes(title('tpot99')) && exported.includes(title('totalRate')))
    assert.ok(exported.split('\r\n').slice(1).every(row=>row.includes(soc)))
  }
})

test('P50 and P99 latency in seconds match the inspected run samples',()=>{
  const run=makeRuns(models[1],versions[0],socVersions[2])[4]
  const samples=makeTimeline(run)
  const check=(values,median,tail)=>{
    const sorted=values.sort((a,b)=>a-b)
    const mid=sorted.length/2
    assert.ok(Math.abs((sorted[mid-1]+sorted[mid])/2-median)<1e-9)
    if(tail!==undefined) assert.ok(Math.abs(sorted[Math.ceil(sorted.length*0.99)-1]-tail)<1e-9)
  }
  check(samples.ttft.map(p=>p.y),run.ttft50,run.ttft99)
  check(samples.tpot.map(p=>p.y/1000),run.tpot50,run.tpot99)
  check(samples.events.map(e=>e.end-e.start),run.latency50)
  assert.ok(run.ttft50<run.ttft && run.ttft<run.ttft99)
  assert.ok(run.tpot50<run.tpot/1000 && run.tpot/1000<run.tpot99)
})
test('derived metrics never use missing measurements or unknown device counts',()=>{
  assert.equal(normalize({tpot_ms_per_token:{p90:0}}).speed,null)
  assert.equal(normalize({output_token_throughput:800}).rate,null)
  assert.equal(normalize({tpot_ms_per_token:{p90:4},output_token_throughput:800},8).speed,250)
  assert.equal(normalize({output_token_throughput:800},8).rate,100)
})
test('all example sweeps are comparable and CSV rows track the selected results',()=>{
  for(const m of models) for(const v of versions){
    const r=makeRuns(m,v)
    assert.equal(new Set(r.map(x=>x.id)).size,24)
    for(const a of r) {
      assert.equal(a.throughput,a.rate*a.cards)
      assert.ok(Math.abs(a.speed*a.tpot-1000)<1e-6)
      assert.equal(a.metrics.successful_requests+a.metrics.error_requests,a.metrics.completed_requests)
      for(const k of Object.keys(axes)) assert.ok(Number.isFinite(a[k]))
    }
    for(const x of xKeys) for(const y of yKeys) if(x!==y){
      const opt=frontier(r,x,y)
      assert.ok(opt.length)
      assert.equal(frontier(opt,x,y).length,opt.length)
      assert.equal(csv(opt).split('\n').length,opt.length+1)
    }
  }
})
test('lower latency wins and ties survive',()=>{
  const a={ttft:1,rate:7},b={ttft:2,rate:6},c={ttft:3,rate:10}
  assert.deepEqual(frontier([a,b,c,{...a}],'ttft','rate'),[a,c,a])
})

test('same-brand configurations keep their identity and can be filtered individually',()=>{
  const all=makeRuns(models[0],versions[0],allSoc)
  const variants=[...new Map(all.map(r=>[variantId(r),r])).values()]
  assert.equal(variants.length,7)
  const ascend=variants.filter(r=>r.vendor==='ascend')
  assert.deepEqual(ascend.map(variantId),variantKeys)
  assert.equal(new Set(ascend.map(r=>r.symbol)).size,5)
  for(const r of ascend){
    const single=makeRuns(models[0],versions[0],r.soc)[0]
    assert.equal(single.symbol,r.symbol)
    for(const dark of [true,false]) assert.equal(stroke(single,dark),stroke(r,dark))
    assert.equal(all.filter(a=>!isHidden(a,[variantId(r)],allSoc)).length,48)
    assert.ok(!isHidden(single,[variantId(r)],r.soc))
  }
  assert.equal(all.filter(r=>!isHidden(r,['asc'],allSoc)).length,16)
  assert.equal(all.filter(r=>!isHidden(r,variantKeys.slice(1),allSoc)).length,24)
  const nv=variants.filter(r=>r.vendor==='nvidia')
  assert.equal(nv.length,2)
  assert.notEqual(nv[0].symbol,nv[1].symbol)
  assert.notDeepEqual(nv[0].dash,nv[1].dash)
})
