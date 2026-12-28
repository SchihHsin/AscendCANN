import test from 'node:test'
import assert from 'node:assert/strict'
import {models,versions,makeRuns,normalize,frontier,axes,xKeys,yKeys,csv} from '../src/metrics.js'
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
